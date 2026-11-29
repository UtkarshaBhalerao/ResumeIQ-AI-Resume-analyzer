import io
import re
from typing import Dict, List

import pymupdf
from docx import Document

from app.services.skills_service import extract_categorized_skills
from app.utils.text_utils import normalize_whitespace, split_meaningful_lines


SECTION_ALIASES: Dict[str, List[str]] = {
    "summary": ["summary", "professional summary", "profile", "objective", "career objective", "about me"],
    "education": ["education", "academic background", "academics", "qualifications"],
    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "employment history",
        "internships",
        "internship",
    ],
    "projects": ["projects", "academic projects", "personal projects", "key projects"],
    "skills": ["skills", "technical skills", "core competencies", "technologies", "tech stack"],
    "certifications": ["certifications", "certificates", "licenses & certifications", "achievements", "awards"],
}

EMAIL_REGEX = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
PHONE_REGEX = re.compile(r"(?:\+?\d{1,3}[\s\-\.]?)?(?:\(?\d{2,4}\)?[\s\-\.]?)?\d{3,5}[\s\-\.]?\d{4,5}")


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract readable text from PDF bytes using PyMuPDF."""
    if not file_bytes:
        raise ValueError("Uploaded PDF file is empty.")
    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise ValueError(f"Unable to open PDF file (corrupted or invalid PDF): {exc}") from exc

    try:
        if doc.needs_pass:
            raise ValueError("Uploaded PDF is password-protected. Please upload an unlocked PDF.")
        if doc.page_count == 0:
            raise ValueError("Uploaded PDF has 0 pages.")

        pages_text: List[str] = []
        for page in doc:
            page_text = page.get_text("text") or ""
            if page_text.strip():
                pages_text.append(page_text)

        combined = normalize_whitespace("\n".join(pages_text))
        if not combined or len(combined) < 20:
            raise ValueError(
                "No extractable text found in PDF. It may be a scanned image-only PDF; please upload a text-based PDF or DOCX."
            )
        return combined
    finally:
        doc.close()


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract readable text from DOCX paragraphs and tables using python-docx."""
    if not file_bytes:
        raise ValueError("Uploaded DOCX file is empty.")
    try:
        document = Document(io.BytesIO(file_bytes))
    except Exception as exc:
        raise ValueError(f"Unable to open DOCX file (corrupted or invalid Word document): {exc}") from exc

    chunks: List[str] = []
    for para in document.paragraphs:
        if para.text and para.text.strip():
            chunks.append(para.text.strip())

    for table in document.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text and cell.text.strip()]
            if row_cells:
                chunks.append(" | ".join(dict.fromkeys(row_cells)))

    combined = normalize_whitespace("\n".join(chunks))
    if not combined or len(combined) < 20:
        raise ValueError("The uploaded DOCX file contains no readable resume text.")
    return combined


def _match_section_heading(line: str) -> str:
    """Return canonical section name if line looks like a section header, else ''."""
    cleaned = re.sub(r"[:\-–—|_]+$", "", line.strip()).strip().lower()
    if len(cleaned) > 42 or len(cleaned.split()) > 5:
        return ""
    for canonical, aliases in SECTION_ALIASES.items():
        if cleaned in aliases:
            return canonical
    return ""


def _extract_name(lines: List[str], email: str) -> str:
    """Heuristically extract candidate name from top header lines."""
    skip_words = {
        "resume", "curriculum vitae", "cv", "profile", "contact", "email",
        "phone", "mobile", "address", "linkedin", "github", "portfolio",
    }
    for line in lines[:6]:
        lower = line.lower().strip()
        if any(tok in lower for tok in ("@", "http", "www.", "+91", "+1", "|")):
            continue
        if lower in skip_words or _match_section_heading(line):
            continue
        if re.search(r"\d{3,}", line):
            continue
        words = [w for w in re.split(r"\s+", line.strip()) if w]
        if 1 <= len(words) <= 4 and all(re.match(r"^[A-Za-z.\-']+$", w) for w in words):
            return line.strip()

    if email:
        local_part = email.split("@")[0]
        parts = [p.capitalize() for p in re.split(r"[._\-]+", local_part) if p.isalpha()]
        if parts:
            return " ".join(parts[:3])
    return ""


def parse_resume_text(raw_text: str) -> Dict:
    """Parse structured fields and sections from extracted resume text."""
    lines = split_meaningful_lines(raw_text)

    email_match = EMAIL_REGEX.search(raw_text)
    email = email_match.group(0) if email_match else ""

    phone = ""
    for match in PHONE_REGEX.finditer(raw_text):
        candidate = match.group(0).strip()
        digits = re.sub(r"\D", "", candidate)
        if 10 <= len(digits) <= 13:
            phone = candidate
            break

    full_name = _extract_name(lines, email)

    section_buckets: Dict[str, List[str]] = {
        "summary": [],
        "education": [],
        "experience": [],
        "projects": [],
        "skills": [],
        "certifications": [],
    }
    sections_found: List[str] = []
    current_section = ""

    for line in lines:
        heading = _match_section_heading(line)
        if heading:
            current_section = heading
            if heading not in sections_found:
                sections_found.append(heading)
            continue
        if current_section:
            clean_item = re.sub(r"^[\u2022\u25cf\u25aa\-\*\•\◦\▪]+\s*", "", line).strip()
            if clean_item:
                section_buckets[current_section].append(clean_item)

    # Fallback education detection if no explicit section header was matched
    if not section_buckets["education"]:
        edu_keywords = re.compile(
            r"\b(b\.?tech|m\.?tech|b\.?sc|m\.?sc|bca|mca|bachelor|master|university|college|institute|gpa|cgpa)\b",
            re.IGNORECASE,
        )
        section_buckets["education"] = [ln for ln in lines if edu_keywords.search(ln)][:6]

    categories = extract_categorized_skills(raw_text)
    soft_skills = categories.get("Soft Skills", [])
    technical_skills: List[str] = []
    for cat_name, items in categories.items():
        if cat_name != "Soft Skills":
            for item in items:
                if item not in technical_skills:
                    technical_skills.append(item)

    return {
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "education": section_buckets["education"][:12],
        "technical_skills": technical_skills,
        "soft_skills": soft_skills,
        "work_experience": section_buckets["experience"][:16],
        "projects": section_buckets["projects"][:14],
        "certifications": section_buckets["certifications"][:10],
        "sections_found": sections_found,
        "summary_text": " ".join(section_buckets["summary"][:5]),
    }
