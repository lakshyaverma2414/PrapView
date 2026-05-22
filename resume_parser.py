from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from docx import Document
from pypdf import PdfReader

try:
    import pythoncom
    from win32com.client import DispatchEx
except ImportError:  # pragma: no cover - optional dependency on Windows only
    pythoncom = None
    DispatchEx = None


SECTION_ALIASES = {
    "PROFESSIONAL SUMMARY": "summary",
    "SUMMARY": "summary",
    "TECHNICAL SKILLS": "skills",
    "SKILLS": "skills",
    "WORK EXPERIENCE": "experience",
    "EXPERIENCE": "experience",
    "PROJECTS": "projects",
    "EDUCATION": "education",
    "CERTIFICATIONS": "certifications",
    "ACHIEVEMENTS & RECOGNITION": "achievements",
    "ACHIEVEMENTS": "achievements",
    "PROFESSIONAL INTERESTS": "interests",
}

EMAIL_RE = re.compile(r"[\w.+-]+@[\w.-]+\.\w+")
LINKEDIN_RE = re.compile(r"(?:https?://)?(?:www\.)?linkedin\.com/[^\s|]+", re.IGNORECASE)


def extract_text(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        reader = PdfReader(str(path))
        return "\n".join((page.extract_text() or "") for page in reader.pages)
    if suffix == ".doc":
        return extract_doc_text(path)
    if suffix == ".docx":
        document = Document(str(path))
        return "\n".join(paragraph.text for paragraph in document.paragraphs)
    if suffix in {".txt", ".text"}:
        return path.read_text(encoding="utf-8", errors="ignore")
    raise ValueError(f"Unsupported file type: {path.suffix}")


def extract_doc_text(path: Path) -> str:
    if pythoncom is None or DispatchEx is None:
        raise RuntimeError(
            "DOC support requires pywin32 and Microsoft Word on Windows."
        )

    pythoncom.CoInitialize()
    word = None
    document = None
    try:
        word = DispatchEx("Word.Application")
        word.Visible = False
        word.DisplayAlerts = 0
        document = word.Documents.Open(str(path.resolve()), False, True)
        return document.Content.Text.replace("\r", "\n")
    finally:
        if document is not None:
            document.Close(False)
        if word is not None:
            word.Quit()
        pythoncom.CoUninitialize()


def normalize_text(text: str) -> str:
    replacements = {
        "\u00a0": " ",
        "\u200b": "",
        "\u2013": " - ",
        "\u2014": " - ",
        "\u2192": " -> ",
        "\uf0b7": "* ",
        "\u2022": "* ",
        "â€”": " - ",
        "â€“": " - ",
        "â†’": " -> ",
    }
    for source, target in replacements.items():
        text = text.replace(source, target)

    # Fix split words from poor extraction such as "P y t h o n".
    text = re.sub(r"\b(?:[A-Za-z]\s+){2,}[A-Za-z]\b", lambda m: m.group(0).replace(" ", ""), text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n[ \t]+", "\n", text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def canonical_heading(line: str) -> str:
    return re.sub(r"\s+", " ", line.strip().upper())


def split_sections(text: str) -> dict[str, str]:
    sections: dict[str, list[str]] = {"preamble": []}
    current = "preamble"

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            sections.setdefault(current, []).append("")
            continue

        heading = canonical_heading(line)
        if heading in SECTION_ALIASES:
            current = SECTION_ALIASES[heading]
            sections.setdefault(current, [])
            continue

        sections.setdefault(current, []).append(line)

    return {name: "\n".join(lines).strip() for name, lines in sections.items()}


def first_non_empty_line(text: str) -> str | None:
    for line in text.splitlines():
        stripped = line.strip()
        if stripped:
            return stripped
    return None


def normalize_name(line: str | None) -> str | None:
    if not line:
        return None
    return line.title() if line.isupper() else line


def clean_inline_text(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([,.;:!?])", r"\1", text)
    return text


def clean_url(url: str | None) -> str | None:
    if not url:
        return None
    url = url.rstrip(".,);]")
    if not url.lower().startswith(("http://", "https://")):
        url = f"https://{url}"
    return url


def unique(items: list[str]) -> list[str]:
    seen: set[str] = set()
    output: list[str] = []
    for item in items:
        normalized = item.casefold()
        if not item or normalized in seen:
            continue
        seen.add(normalized)
        output.append(item)
    return output


def split_list_values(value: str) -> list[str]:
    parts: list[str] = []
    buffer: list[str] = []
    depth = 0
    i = 0

    while i < len(value):
        char = value[i]
        if char == "(":
            depth += 1
        elif char == ")" and depth > 0:
            depth -= 1

        if depth == 0 and char in {",", ";"}:
            item = clean_inline_text("".join(buffer))
            if item:
                parts.append(item)
            buffer = []
            i += 1
            continue

        if depth == 0 and value[i : i + 3] == " | ":
            item = clean_inline_text("".join(buffer))
            if item:
                parts.append(item)
            buffer = []
            i += 3
            continue

        buffer.append(char)
        i += 1

    tail = clean_inline_text("".join(buffer))
    if tail:
        parts.append(tail)
    return parts


def merge_colon_lines(section_text: str) -> list[str]:
    merged: list[str] = []
    for raw_line in section_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if ":" in line or not merged:
            merged.append(line)
        else:
            merged[-1] = f"{merged[-1]} {line}"
    return merged


def tokenize_section(section_text: str) -> list[tuple[str, str]]:
    tokens: list[tuple[str, str]] = []

    for raw_line in section_text.splitlines():
        line = raw_line.strip()
        if not line:
            if not tokens or tokens[-1][0] != "blank":
                tokens.append(("blank", ""))
            continue

        bullet_match = re.match(r"^(?:[\*\-])\s*(.+)$", line)
        if bullet_match:
            tokens.append(("bullet", clean_inline_text(bullet_match.group(1))))
            continue

        if tokens and tokens[-1][0] == "bullet" and line[:1].islower():
            previous = tokens[-1][1]
            tokens[-1] = ("bullet", clean_inline_text(f"{previous} {line}"))
            continue

        tokens.append(("line", line))

    while tokens and tokens[-1][0] == "blank":
        tokens.pop()
    return tokens


def extract_candidate_info(text: str, preamble: str) -> dict[str, str | None]:
    email_match = EMAIL_RE.search(text)
    linkedin_match = LINKEDIN_RE.search(text)
    return {
        "name": normalize_name(first_non_empty_line(preamble)),
        "email": email_match.group(0) if email_match else None,
        "linkedin": clean_url(linkedin_match.group(0)) if linkedin_match else None,
    }


def extract_summary(summary_text: str) -> str | None:
    if not summary_text:
        return None
    normalized = clean_inline_text(summary_text.replace("\n", " "))
    if not normalized:
        return None
    sentences = re.split(r"(?<=[.!?])\s+", normalized)
    return " ".join(sentences[:3]).strip()


def extract_skills(skills_text: str, full_text: str) -> dict[str, list[str]]:
    technical: list[str] = []
    for line in merge_colon_lines(skills_text):
        value = line.split(":", 1)[1] if ":" in line else line
        technical.extend(split_list_values(value))

    soft_skill_map = {
        "leadership": "Leadership",
        "communication": "Communication",
        "collaboration": "Collaboration",
        "teamwork": "Teamwork",
        "problem solving": "Problem solving",
        "self-directed": "Self-directed",
        "independent": "Independent",
    }
    lowered = full_text.lower()
    soft_skills = [label for phrase, label in soft_skill_map.items() if phrase in lowered]

    return {
        "technical": unique(technical),
        "soft_skills": unique(soft_skills),
    }


def parse_detail_line(detail_line: str | None) -> tuple[str | None, str | None]:
    if not detail_line:
        return None, None
    parts = [clean_inline_text(part) for part in re.split(r"\s+\|\s+", detail_line) if clean_inline_text(part)]
    if not parts:
        return None, None
    company = parts[0]
    duration = parts[-1] if len(parts) >= 2 else None
    return company, duration


def extract_experience(experience_text: str) -> list[dict[str, object]]:
    tokens = tokenize_section(experience_text)
    entries: list[dict[str, object]] = []
    i = 0

    while i < len(tokens):
        if tokens[i][0] != "line":
            i += 1
            continue

        role = clean_inline_text(tokens[i][1])
        i += 1

        while i < len(tokens) and tokens[i][0] == "blank":
            i += 1

        detail_line = None
        if i < len(tokens) and tokens[i][0] == "line" and "|" in tokens[i][1]:
            detail_line = tokens[i][1]
            i += 1

        responsibilities: list[str] = []
        while i < len(tokens):
            token_type, token_value = tokens[i]
            if token_type == "bullet":
                responsibilities.append(token_value)
                i += 1
                continue
            if token_type == "blank":
                lookahead = i + 1
                while lookahead < len(tokens) and tokens[lookahead][0] == "blank":
                    lookahead += 1
                if lookahead < len(tokens) and tokens[lookahead][0] == "line":
                    break
                i = lookahead
                continue
            break

        company, duration = parse_detail_line(detail_line)
        entries.append(
            {
                "company": company,
                "role": role,
                "duration": duration,
                "key_responsibilities": responsibilities,
            }
        )

    return entries


def parse_project_header(header_line: str) -> tuple[str, list[str]]:
    if "|" not in header_line:
        return clean_inline_text(header_line), []
    title_part, tech_part = [part.strip() for part in header_line.split("|", 1)]
    title = clean_inline_text(re.sub(r"\[[^\]]+\]", "", title_part))
    tech_stack = split_list_values(tech_part)
    return title, tech_stack


def summarize_bullets(bullets: list[str]) -> str | None:
    if not bullets:
        return None
    summary = ". ".join(bullets[:2])
    return clean_inline_text(summary)


def extract_projects(projects_text: str) -> list[dict[str, object]]:
    tokens = tokenize_section(projects_text)
    projects: list[dict[str, object]] = []
    i = 0

    while i < len(tokens):
        if tokens[i][0] != "line":
            i += 1
            continue

        header = tokens[i][1]
        i += 1
        bullets: list[str] = []

        while i < len(tokens):
            token_type, token_value = tokens[i]
            if token_type == "bullet":
                bullets.append(token_value)
                i += 1
                continue
            if token_type == "blank":
                lookahead = i + 1
                while lookahead < len(tokens) and tokens[lookahead][0] == "blank":
                    lookahead += 1
                if lookahead < len(tokens) and tokens[lookahead][0] == "line":
                    break
                i = lookahead
                continue
            break

        title, tech_stack = parse_project_header(header)
        projects.append(
            {
                "title": title or None,
                "tech_stack": tech_stack,
                "description": summarize_bullets(bullets),
            }
        )

    return projects


def extract_education(education_text: str) -> list[dict[str, str | None]]:
    tokens = tokenize_section(education_text)
    entries: list[dict[str, str | None]] = []
    i = 0

    while i < len(tokens):
        if tokens[i][0] != "line":
            i += 1
            continue

        degree = clean_inline_text(tokens[i][1])
        i += 1

        while i < len(tokens) and tokens[i][0] == "blank":
            i += 1

        detail_line = None
        if i < len(tokens) and tokens[i][0] == "line":
            detail_line = tokens[i][1]
            i += 1

        while i < len(tokens) and tokens[i][0] == "line":
            i += 1

        institution, year = parse_detail_line(detail_line)
        entries.append(
            {
                "degree": degree or None,
                "institution": institution,
                "year": year,
            }
        )

    return entries


def build_resume_json(raw_text: str) -> dict[str, object]:
    normalized_text = normalize_text(raw_text)
    sections = split_sections(normalized_text)

    return {
        "candidate_info": extract_candidate_info(normalized_text, sections.get("preamble", "")),
        "summary": extract_summary(sections.get("summary", "")),
        "skills": extract_skills(sections.get("skills", ""), normalized_text),
        "experience": extract_experience(sections.get("experience", "")),
        "projects": extract_projects(sections.get("projects", "")),
        "education": extract_education(sections.get("education", "")),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Parse a resume into structured JSON.")
    parser.add_argument("input_file", help="Path to a PDF, DOC, DOCX, or TXT resume.")
    parser.add_argument("-o", "--output", help="Optional path to write the JSON output.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    input_path = Path(args.input_file)
    raw_text = extract_text(input_path)
    parsed = build_resume_json(raw_text)
    output = json.dumps(parsed, indent=2, ensure_ascii=False)

    if args.output:
        Path(args.output).write_text(output, encoding="utf-8")
    else:
        print(output)


if __name__ == "__main__":
    main()
