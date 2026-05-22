from __future__ import annotations

import json
import os
from typing import Any

from google import genai
from pydantic import BaseModel, Field

from resume_parser import build_resume_json

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-pro")
GEMINI_FALLBACK_MODELS = [
    model.strip()
    for model in os.getenv(
        "GEMINI_FALLBACK_MODELS",
        "gemini-3.5-flash,gemini-2.5-flash,gemini-2.0-flash",
    ).split(",")
    if model.strip()
]


class FirstQuestionPayload(BaseModel):
    next_question: str = Field(description="The first interview question tailored to the role and resume.")


class FeedbackPayload(BaseModel):
    strong: list[str] = Field(description="Two or three concise strengths from the user's answer.")
    weak: list[str] = Field(description="Two or three concrete areas to improve in the answer.")
    model_answer: str = Field(description="A strong example answer the candidate could learn from.")
    next_question: str = Field(description="The next interview question to ask.")


class ScorecardPayload(BaseModel):
    communication: int = Field(description="Communication score from 0 to 100.", ge=0, le=100)
    technical_depth: int = Field(description="Technical depth score from 0 to 100.", ge=0, le=100)
    relevance: int = Field(description="Relevance score from 0 to 100.", ge=0, le=100)
    confidence: int = Field(description="Confidence score from 0 to 100.", ge=0, le=100)


def _get_client() -> genai.Client | None:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    return genai.Client(api_key=api_key)


def _model_candidates() -> list[str]:
    ordered: list[str] = []
    for model_name in [GEMINI_MODEL, *GEMINI_FALLBACK_MODELS]:
        if model_name and model_name not in ordered:
            ordered.append(model_name)
    return ordered


def _generate_structured(prompt: str, schema: type[BaseModel]) -> dict[str, Any] | None:
    client = _get_client()
    if client is None:
        return None

    for model_name in _model_candidates():
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "response_schema": schema,
                },
            )
            return schema.model_validate_json(response.text).model_dump()
        except Exception:
            continue
    return None


def _resume_context(resume_text: str) -> str:
    resume_json = build_resume_json(resume_text)
    return json.dumps(resume_json, ensure_ascii=False, indent=2)


def _user_answer_count(transcript: list[dict[str, str]]) -> int:
    return sum(1 for item in transcript if item["role"] == "user")


def _question_stage(answer_count: int) -> str:
    if answer_count <= 0:
        return "opening"
    if answer_count == 1:
        return "basic"
    if answer_count == 2:
        return "transition"
    return "technical"


def _stage_guidance(answer_count: int) -> str:
    stage = _question_stage(answer_count)
    if stage == "opening":
        return (
            "This is the very first question. Ask a warm, simple opener about the candidate's background, "
            "interest in the role, or a high-level summary of their experience. Do not ask technical theory."
        )
    if stage == "basic":
        return (
            "This is still an early-stage question. Ask about resume experience, project ownership, teamwork, "
            "or how the candidate approached past work. Keep it practical and non-intimidating."
        )
    if stage == "transition":
        return (
            "Now begin transitioning into technical depth. Ask a practical, role-relevant technical question "
            "based on the candidate's resume, but keep it moderate rather than highly advanced."
        )
    return (
        "Now ask a deeper technical or problem-solving question. Focus on tradeoffs, debugging, design decisions, "
        "or execution details relevant to the role and resume."
    )


def _fallback_first_question(role: str, resume_text: str) -> dict[str, str]:
    resume_json = build_resume_json(resume_text)
    return {
        "next_question": (
            f"To get started for this {role} interview, could you briefly introduce yourself and walk me through "
            "the experience from your resume that best prepared you for this role?"
        )
    }


def _fallback_feedback(role: str, resume_text: str, transcript: list[dict[str, str]]) -> dict[str, object]:
    last_answer = next((item["content"] for item in reversed(transcript) if item["role"] == "user"), "")
    resume_json = build_resume_json(resume_text)
    skills = resume_json.get("skills", {}).get("technical", [])
    user_answer_count = _user_answer_count(transcript)
    next_skill = skills[min(max(user_answer_count - 1, 0), max(len(skills) - 1, 0))] if skills else "your core tools and methods"
    answer_length = len(last_answer.split())

    strong = ["You addressed the question directly.", "Your answer stayed relevant to the role."]
    weak = [
        "Add a concrete example with measurable impact.",
        "Explain the decision-making behind your approach.",
    ]
    if answer_length < 40:
        weak[0] = "Go deeper and include more detail to show your thinking."

    fallback_questions = [
        (
            "Tell me about a project or experience from your resume that is most relevant to this role, "
            "and explain what your responsibility was."
        ),
        (
            f"In that work, how did you stay organized, collaborate with others, and decide what to prioritize "
            f"as a {role} candidate?"
        ),
        (
            f"Let's move into the technical side a bit. How would you use {next_skill} to handle a realistic "
            f"{role} task or challenge?"
        ),
        (
            f"Now let's go deeper technically. Describe a debugging, tradeoff, or problem-solving situation "
            f"where your work with {next_skill} made a meaningful difference."
        ),
    ]

    return {
        "strong": strong,
        "weak": weak,
        "model_answer": (
            "A strong answer should explain the situation, your specific actions, the tools or concepts you used, "
            "and the measurable result or lesson learned."
        ),
        "next_question": fallback_questions[min(max(user_answer_count - 1, 0), len(fallback_questions) - 1)],
    }


def _fallback_scorecard(transcript: list[dict[str, str]]) -> dict[str, int]:
    answers = [item["content"] for item in transcript if item["role"] == "user"]
    avg_words = sum(len(answer.split()) for answer in answers) // max(len(answers), 1)
    communication = min(92, 60 + avg_words // 2)
    technical_depth = min(90, 58 + avg_words // 2)
    relevance = min(94, 65 + avg_words // 2)
    confidence = min(88, 55 + avg_words // 2)
    return {
        "communication": communication,
        "technical_depth": technical_depth,
        "relevance": relevance,
        "confidence": confidence,
    }


def generate_first_question(role: str, resume_text: str) -> dict[str, str]:
    prompt = f"""
You are an AI mock interviewer.
Generate the first interview question for the role "{role}".
Use the candidate resume context below.
Ask one concise but thoughtful opening question.
The interview must ramp up naturally: start basic and friendly before moving into technical depth.
{_stage_guidance(0)}

Resume JSON:
{_resume_context(resume_text)}
""".strip()

    return _generate_structured(prompt, FirstQuestionPayload) or _fallback_first_question(role, resume_text)


def evaluate_answer_and_ask_next(role: str, resume_text: str, transcript: list[dict[str, str]]) -> dict[str, object]:
    answer_count = _user_answer_count(transcript)
    prompt = f"""
You are an AI mock interview coach for the role "{role}".
Evaluate the latest user answer in the transcript.
Return concise coaching feedback and then ask exactly one next interview question.
Keep the tone professional, practical, and encouraging.
The interview must ramp up naturally: start basic, then move into moderate technical depth, then ask deeper technical questions later.
The transcript currently contains {answer_count} candidate answers.
{_stage_guidance(answer_count)}

Resume JSON:
{_resume_context(resume_text)}

Transcript:
{json.dumps(transcript, ensure_ascii=False, indent=2)}
""".strip()

    return _generate_structured(prompt, FeedbackPayload) or _fallback_feedback(role, resume_text, transcript)


def generate_final_scorecard(transcript: list[dict[str, str]]) -> dict[str, int]:
    prompt = f"""
You are an AI interview evaluator.
Review this transcript and grade the candidate from 0 to 100 on communication, technical_depth, relevance, and confidence.
Return only the scorecard.

Transcript:
{json.dumps(transcript, ensure_ascii=False, indent=2)}
""".strip()

    return _generate_structured(prompt, ScorecardPayload) or _fallback_scorecard(transcript)
