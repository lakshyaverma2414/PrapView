from __future__ import annotations

import re
import textwrap
from datetime import datetime
from io import BytesIO

from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas


def _safe_filename(value: str) -> str:
    normalized = re.sub(r"[^A-Za-z0-9_-]+", "_", value.strip())
    return normalized.strip("_") or "report"


def _score_summary(scorecard: dict) -> tuple[int, str]:
    overall = round(
        (
            scorecard["communication"]
            + scorecard["technical_depth"]
            + scorecard["relevance"]
            + scorecard["confidence"]
        )
        / 4
    )
    if overall >= 85:
        label = "Strong interview performance"
    elif overall >= 70:
        label = "Promising with room to sharpen"
    else:
        label = "Good foundation to build on"
    return overall, label


def _improvement_points(scorecard: dict) -> list[str]:
    suggestions: list[str] = []
    if scorecard["communication"] < 75:
        suggestions.append("Use tighter answer structure and lead with the direct answer before details.")
    if scorecard["technical_depth"] < 75:
        suggestions.append("Add more explanation around tradeoffs, tools, and why specific decisions were made.")
    if scorecard["relevance"] < 75:
        suggestions.append("Tie each answer back to the target role so the impact is obvious to the interviewer.")
    if scorecard["confidence"] < 75:
        suggestions.append("Slow down slightly and close answers with a clear takeaway or result.")
    if not suggestions:
        suggestions.append("Maintain your current structure and add a few more concrete metrics to make answers even stronger.")
    return suggestions


def _draw_wrapped_lines(pdf: canvas.Canvas, lines: list[str], x: int, y: int, width: int, font_name: str, font_size: int) -> int:
    pdf.setFont(font_name, font_size)
    current_y = y
    for line in lines:
        wrapped = simpleSplit(line, font_name, font_size, width)
        for wrapped_line in wrapped:
            if current_y < 72:
                pdf.showPage()
                pdf.setFont(font_name, font_size)
                current_y = 720
            pdf.drawString(x, current_y, wrapped_line)
            current_y -= font_size + 4
    return current_y


def build_report_pdf(session: dict) -> tuple[bytes, str]:
    resume_json = session["resume_json"]
    scorecard = session.get("scorecard")
    if not scorecard:
        raise ValueError("Interview scorecard is not available yet.")

    candidate_info = resume_json.get("candidate_info", {})
    candidate_name = candidate_info.get("name") or "Anonymous Candidate"
    summary = resume_json.get("summary") or "No resume summary was available. The interview relied on extracted skills and transcript content."
    skills = resume_json.get("skills", {}).get("technical", [])
    overall_score, performance_label = _score_summary(scorecard)
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M")

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    pdf.setTitle(f"AI Interview Report - {candidate_name}")
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawString(50, height - 60, "AI Mock Interview Report")
    pdf.setFont("Helvetica", 11)
    pdf.drawString(50, height - 84, f"Generated: {created_at}")

    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(50, height - 125, candidate_name)
    pdf.setFont("Helvetica", 12)
    pdf.drawString(50, height - 145, f"Target Role: {session['role']}")
    pdf.drawString(50, height - 162, f"Overall Score: {overall_score}/100")
    pdf.drawString(50, height - 179, f"Assessment: {performance_label}")

    y = height - 220
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "Scorecard")
    y -= 22
    score_lines = [
        f"Communication: {scorecard['communication']}/100",
        f"Technical Depth: {scorecard['technical_depth']}/100",
        f"Relevance: {scorecard['relevance']}/100",
        f"Confidence: {scorecard['confidence']}/100",
    ]
    y = _draw_wrapped_lines(pdf, score_lines, 60, y, 500, "Helvetica", 11)

    y -= 8
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "Resume Summary")
    y -= 22
    y = _draw_wrapped_lines(pdf, [summary], 60, y, 500, "Helvetica", 11)

    y -= 8
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "Detected Skills")
    y -= 22
    skill_text = ", ".join(skills[:18]) if skills else "No explicit skills were extracted from the resume."
    y = _draw_wrapped_lines(pdf, [skill_text], 60, y, 500, "Helvetica", 11)

    y -= 8
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "Improvement Priorities")
    y -= 22
    improvement_lines = [f"- {item}" for item in _improvement_points(scorecard)]
    y = _draw_wrapped_lines(pdf, improvement_lines, 60, y, 500, "Helvetica", 11)

    y -= 8
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "Interview Transcript")
    y -= 22
    transcript_lines: list[str] = []
    for index, message in enumerate(session["transcript"], start=1):
        speaker = "AI Coach" if message["role"] == "assistant" else "Candidate"
        content = " ".join(textwrap.wrap(message["content"], width=95))
        transcript_lines.append(f"{index}. {speaker}: {content}")
    _draw_wrapped_lines(pdf, transcript_lines, 60, y, 500, "Helvetica", 10)

    pdf.save()
    buffer.seek(0)
    filename = f"{_safe_filename(candidate_name)}_{_safe_filename(session['role'])}_interview_report.pdf"
    return buffer.read(), filename
