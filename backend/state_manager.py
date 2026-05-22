from __future__ import annotations

from threading import Lock
from uuid import uuid4

from resume_parser import build_resume_json

from .schemas import InterviewState

_SESSION_LOCK = Lock()
_SESSIONS: dict[str, dict] = {}


def create_session(role: str, resume_text: str) -> str:
    session_id = uuid4().hex
    resume_json = build_resume_json(resume_text)
    state = InterviewState(
        session_id=session_id,
        role=role.strip(),
        resume_json=resume_json,
        transcript=[],
        question_count=0,
    ).model_dump()
    state["resume_text"] = resume_text

    with _SESSION_LOCK:
        _SESSIONS[session_id] = state

    return session_id


def get_session(session_id: str) -> dict:
    with _SESSION_LOCK:
        session = _SESSIONS.get(session_id)
        if session is None:
            raise KeyError(f"Unknown session_id: {session_id}")
        return session


def update_transcript(session_id: str, role: str, content: str) -> None:
    with _SESSION_LOCK:
        session = _SESSIONS.get(session_id)
        if session is None:
            raise KeyError(f"Unknown session_id: {session_id}")
        session["transcript"].append({"role": role, "content": content})


def increment_question_count(session_id: str) -> int:
    with _SESSION_LOCK:
        session = _SESSIONS.get(session_id)
        if session is None:
            raise KeyError(f"Unknown session_id: {session_id}")
        session["question_count"] += 1
        return session["question_count"]


def set_scorecard(session_id: str, scorecard: dict) -> None:
    with _SESSION_LOCK:
        session = _SESSIONS.get(session_id)
        if session is None:
            raise KeyError(f"Unknown session_id: {session_id}")
        session["scorecard"] = scorecard
