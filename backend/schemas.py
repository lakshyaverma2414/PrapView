from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class StartInterviewRequest(BaseModel):
    role: str = Field(..., min_length=1)
    resume_text: str = Field(..., min_length=1)


class ChatMessageRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    user_answer: str = Field(..., min_length=1)


class InterviewState(BaseModel):
    session_id: str
    role: str
    resume_json: dict[str, Any]
    transcript: list[dict[str, str]]
    question_count: int = 0


class ResumeParseResponse(BaseModel):
    candidate_name: str | None
    summary: str | None
    skills: list[str]
    resume_text: str
    resume_json: dict[str, Any]


class StartInterviewResponse(BaseModel):
    session_id: str
    first_question: str
    question_count: int


class ChatTurnFeedback(BaseModel):
    complete: bool = False
    question_count: int
    strong: list[str]
    weak: list[str]
    model_answer: str
    next_question: str


class FinalScorecardResponse(BaseModel):
    complete: bool = True
    question_count: int
    communication: int
    technical_depth: int
    relevance: int
    confidence: int
    transcript: list[dict[str, str]]
    report_url: str | None = None
