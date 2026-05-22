from __future__ import annotations

from pathlib import Path
from tempfile import NamedTemporaryFile
import platform

from fastapi import UploadFile

from resume_parser import build_resume_json, extract_text, normalize_text

ALLOWED_SUFFIXES = {".pdf", ".doc", ".docx", ".txt", ".text"}


def parse_resume_upload(upload: UploadFile, file_bytes: bytes) -> dict[str, object]:
    suffix = Path(upload.filename or "").suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise ValueError("Unsupported file type. Use PDF, DOC, DOCX, or TXT.")
    if suffix == ".doc" and platform.system() != "Windows":
        raise ValueError("DOC files are not supported in this deployment. Please upload PDF, DOCX, or TXT.")

    with NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        temp_path = Path(temp_file.name)
        temp_file.write(file_bytes)

    try:
        raw_text = extract_text(temp_path)
        resume_text = normalize_text(raw_text)
        resume_json = build_resume_json(resume_text)
        skills = resume_json.get("skills", {}).get("technical", [])
        candidate_name = resume_json.get("candidate_info", {}).get("name")
        summary = resume_json.get("summary")
        return {
            "candidate_name": candidate_name,
            "summary": summary,
            "skills": skills,
            "resume_text": resume_text,
            "resume_json": resume_json,
        }
    finally:
        temp_path.unlink(missing_ok=True)
