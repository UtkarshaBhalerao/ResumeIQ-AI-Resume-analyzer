from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    resume_id: Optional[str] = None
    resume_text: Optional[str] = ""
    file_name: Optional[str] = "Uploaded Resume"
    job_description: Optional[str] = ""


class MatchRequest(BaseModel):
    resume_id: Optional[str] = None
    resume_text: Optional[str] = ""
    job_description: str = Field(..., min_length=10, description="Target job description text")
    file_name: Optional[str] = ""


class RecommendationsRequest(BaseModel):
    resume_id: Optional[str] = None
    resume_text: Optional[str] = ""
    job_description: Optional[str] = ""
    file_name: Optional[str] = ""


class ParsedResume(BaseModel):
    full_name: str = ""
    email: str = ""
    phone: str = ""
    education: List[str] = []
    technical_skills: List[str] = []
    soft_skills: List[str] = []
    work_experience: List[str] = []
    projects: List[str] = []
    certifications: List[str] = []
    sections_found: List[str] = []
    summary_text: str = ""


class ScoreBreakdownItem(BaseModel):
    category: str
    score: float
    max_score: float
    reason: str


class AtsScoreResult(BaseModel):
    overall_score: float
    breakdown: List[ScoreBreakdownItem]
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]
    summary: str
    disclaimer: str


class SkillsAnalysisResult(BaseModel):
    detected_skills: List[str]
    missing_skills: List[str]
    categories: Dict[str, List[str]]
    skills_to_improve: List[str]
    inferred_domain: str


class JobMatchResult(BaseModel):
    match_percentage: float
    cosine_similarity_pct: float
    keyword_match_pct: float
    matched_keywords: List[str]
    missing_keywords: List[str]
    skill_gaps: List[str]
    recommendations: List[str]


class WeakBulletImprovement(BaseModel):
    original: str
    issue: str
    suggestion: str


class RoleFitItem(BaseModel):
    role: str
    fit_score: int


class RecommendationsResult(BaseModel):
    weak_bullet_improvements: List[WeakBulletImprovement]
    missing_sections: List[str]
    relevant_skills: List[str]
    suggested_projects: List[str]
    summary_improvements: List[str]
    suitable_job_roles: List[RoleFitItem]


class UploadResponse(BaseModel):
    resume_id: str
    file_name: str
    file_size: int
    raw_text: str
    parsed_resume: ParsedResume
    document_stats: Dict[str, Any]


class FullAnalysisResponse(BaseModel):
    resume_id: str
    file_name: str
    created_at: str
    storage_mode: str
    raw_text: str
    document_stats: Dict[str, Any]
    parsed_resume: ParsedResume
    skills_analysis: SkillsAnalysisResult
    ats_score: AtsScoreResult
    job_match: Optional[JobMatchResult] = None
    recommendations: RecommendationsResult
