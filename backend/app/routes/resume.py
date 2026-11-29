import os
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.models.schemas import (
    AnalyzeRequest,
    FullAnalysisResponse,
    JobMatchResult,
    MatchRequest,
    RecommendationsRequest,
    UploadResponse,
)
from app.services.ats_service import evaluate_ats_score
from app.services.database_service import db_service
from app.services.matcher_service import compute_job_match
from app.services.parser_service import (
    extract_text_from_docx,
    extract_text_from_pdf,
    parse_resume_text,
)
from app.services.recommendations_service import generate_recommendations
from app.services.skills_service import analyze_skills
from app.utils.text_utils import split_meaningful_lines

router = APIRouter(tags=["Resume Analysis"])

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "10"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024


def _resolve_resume_text(resume_id: Optional[str], resume_text: Optional[str]) -> str:
    text = (resume_text or "").strip()
    if not text and resume_id:
        text = db_service.get_raw_text(resume_id).strip()
    if not text and resume_id:
        record = db_service.get_by_id(resume_id)
        if record and isinstance(record.get("parsed_resume"), dict):
            parsed = record["parsed_resume"]
            parts = [
                parsed.get("summary_text", ""),
                " ".join(parsed.get("technical_skills", [])),
                " ".join(parsed.get("soft_skills", [])),
                " ".join(parsed.get("work_experience", [])),
                " ".join(parsed.get("projects", [])),
                " ".join(parsed.get("education", [])),
                " ".join(parsed.get("certifications", [])),
            ]
            text = "\n".join(p for p in parts if p).strip()
    if not text:
        raise HTTPException(
            status_code=400,
            detail="Resume text is missing. Please upload a PDF or DOCX resume first.",
        )
    return text


@router.post("/resume/upload", response_model=UploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    """Accept a PDF or DOCX upload via FormData, extract text in memory, and parse key fields."""
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="No file provided.")

    filename = file.filename.strip()
    lower_name = filename.lower()
    if not (lower_name.endswith(".pdf") or lower_name.endswith(".docx")):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Only .pdf and .docx resumes are supported.",
        )

    file_bytes = await file.read()
    file_size = len(file_bytes)
    if file_size == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty (0 bytes).")
    if file_size > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds the maximum allowed size of {MAX_UPLOAD_MB} MB.",
        )

    try:
        if lower_name.endswith(".pdf"):
            raw_text = extract_text_from_pdf(file_bytes)
        else:
            raw_text = extract_text_from_docx(file_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected error while reading uploaded document: {exc}",
        ) from exc

    parsed_resume = parse_resume_text(raw_text)
    resume_id = str(uuid.uuid4())
    db_service.cache_raw_text(resume_id, raw_text, filename)

    lines = split_meaningful_lines(raw_text)
    document_stats = {
        "word_count": len(raw_text.split()),
        "line_count": len(lines),
        "char_count": len(raw_text),
        "file_type": "PDF" if lower_name.endswith(".pdf") else "DOCX",
    }

    return {
        "resume_id": resume_id,
        "file_name": filename,
        "file_size": file_size,
        "raw_text": raw_text,
        "parsed_resume": parsed_resume,
        "document_stats": document_stats,
    }


@router.post("/analyze-resume", response_model=FullAnalysisResponse)
@router.post("/resume/analyze", response_model=FullAnalysisResponse)
def analyze_resume(payload: AnalyzeRequest):
    """Run full parsing, NLP skill extraction, ATS scoring, optional JD match, and recommendations."""
    raw_text = _resolve_resume_text(payload.resume_id, payload.resume_text)
    resume_id = payload.resume_id or str(uuid.uuid4())
    file_name = (payload.file_name or "Uploaded Resume").strip()
    job_desc = (payload.job_description or "").strip()

    parsed_resume = parse_resume_text(raw_text)
    skills_analysis = analyze_skills(raw_text, job_desc)
    ats_score = evaluate_ats_score(raw_text, parsed_resume, skills_analysis, job_desc)
    recommendations = generate_recommendations(raw_text, parsed_resume, skills_analysis, job_desc)

    job_match = None
    if len(job_desc) >= 20:
        job_match = compute_job_match(raw_text, job_desc)

    lines = split_meaningful_lines(raw_text)
    document_stats = {
        "word_count": len(raw_text.split()),
        "line_count": len(lines),
        "char_count": len(raw_text),
    }

    created_at = datetime.now(timezone.utc).isoformat()
    record = {
        "resume_id": resume_id,
        "file_name": file_name,
        "created_at": created_at,
        "storage_mode": db_service.status()["mode"],
        "raw_text": raw_text,
        "document_stats": document_stats,
        "parsed_resume": parsed_resume,
        "skills_analysis": skills_analysis,
        "ats_score": ats_score,
        "job_match": job_match,
        "recommendations": recommendations,
    }

    actual_mode = db_service.save_analysis(record)
    record["storage_mode"] = actual_mode
    return record


@router.post("/resume/match", response_model=JobMatchResult)
def match_job_description(payload: MatchRequest):
    """Compare resume against job description using TF-IDF + Cosine Similarity + keyword overlap."""
    raw_text = _resolve_resume_text(payload.resume_id, payload.resume_text)
    try:
        result = compute_job_match(raw_text, payload.job_description)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if payload.resume_id:
        db_service.update_job_match(payload.resume_id, result)

    return result


@router.post("/resume/recommendations")
def generate_resume_recommendations(payload: RecommendationsRequest):
    """Generate tailored resume improvement recommendations based on actual resume content."""
    raw_text = _resolve_resume_text(payload.resume_id, payload.resume_text)
    parsed_resume = parse_resume_text(raw_text)
    skills_analysis = analyze_skills(raw_text, payload.job_description or "")
    recommendations = generate_recommendations(
        raw_text,
        parsed_resume,
        skills_analysis,
        payload.job_description or "",
    )
    return {"recommendations": recommendations}


@router.get("/resume/history")
def get_analysis_history(limit: int = Query(default=25, ge=1, le=100)):
    """Return analysis history from MongoDB or in-memory session storage."""
    items = db_service.get_history(limit=limit)
    return {
        "items": items,
        "count": len(items),
        "storage": db_service.status(),
    }


@router.delete("/resume/{resume_id}")
def delete_resume_analysis(resume_id: str):
    """Delete an uploaded/analyzed resume record from session cache and MongoDB."""
    deleted = db_service.delete_analysis(resume_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Resume analysis record not found.")
    return {"deleted": True, "resume_id": resume_id}
