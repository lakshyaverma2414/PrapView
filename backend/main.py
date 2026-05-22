from __future__ import annotations

from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from . import llm_service, report_service, resume_service, state_manager
from .schemas import (
    ChatMessageRequest,
    ChatTurnFeedback,
    FinalScorecardResponse,
    ResumeParseResponse,
    StartInterviewRequest,
    StartInterviewResponse,
)

app = FastAPI(
    title="AI Mock Interview Coach API",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
@app.get("/api/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/resume/parse", response_model=ResumeParseResponse)
@app.post("/api/resume/parse", response_model=ResumeParseResponse)
async def parse_resume(file: UploadFile = File(...)) -> ResumeParseResponse:
    try:
        file_bytes = await file.read()
        parsed = resume_service.parse_resume_upload(file, file_bytes)
        return ResumeParseResponse(**parsed)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive API wrapper
        raise HTTPException(status_code=500, detail="Resume parsing failed.") from exc


@app.post("/start", response_model=StartInterviewResponse)
@app.post("/api/start", response_model=StartInterviewResponse)
def start_interview(payload: StartInterviewRequest) -> StartInterviewResponse:
    session_id = state_manager.create_session(payload.role, payload.resume_text)
    first_question = llm_service.generate_first_question(payload.role, payload.resume_text)
    state_manager.update_transcript(session_id, "assistant", first_question["next_question"])
    question_count = state_manager.increment_question_count(session_id)
    return StartInterviewResponse(
        session_id=session_id,
        first_question=first_question["next_question"],
        question_count=question_count,
    )


@app.post("/chat", response_model=ChatTurnFeedback | FinalScorecardResponse)
@app.post("/api/chat", response_model=ChatTurnFeedback | FinalScorecardResponse)
def chat(payload: ChatMessageRequest) -> ChatTurnFeedback | FinalScorecardResponse:
    try:
        session = state_manager.get_session(payload.session_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Interview session not found.") from exc

    state_manager.update_transcript(payload.session_id, "user", payload.user_answer)

    if session["question_count"] < 4:
        feedback = llm_service.evaluate_answer_and_ask_next(
            role=session["role"],
            resume_text=session["resume_text"],
            transcript=session["transcript"],
        )
        state_manager.update_transcript(payload.session_id, "assistant", feedback["next_question"])
        question_count = state_manager.increment_question_count(payload.session_id)
        return ChatTurnFeedback(question_count=question_count, **feedback)

    scorecard = llm_service.generate_final_scorecard(session["transcript"])
    state_manager.set_scorecard(payload.session_id, scorecard)
    return FinalScorecardResponse(
        question_count=session["question_count"],
        transcript=session["transcript"],
        report_url=f"/api/report/{payload.session_id}",
        **scorecard,
    )


@app.get("/report/{session_id}")
@app.get("/api/report/{session_id}")
def download_report(session_id: str) -> StreamingResponse:
    try:
        session = state_manager.get_session(session_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Interview session not found.") from exc

    try:
        pdf_bytes, filename = report_service.build_report_pdf(session)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )
