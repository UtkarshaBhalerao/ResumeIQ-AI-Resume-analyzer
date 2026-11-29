import re
from typing import Dict, List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.services.skills_service import extract_categorized_skills
from app.utils.text_utils import STOP_WORDS


def _extract_meaningful_keywords(text: str, max_terms: int = 30) -> List[str]:
    """Extract clean domain keywords from text (filtering stop words and noise)."""
    tokens = re.findall(r"[A-Za-z][A-Za-z0-9\+\.#\-]{1,24}", text.lower())
    freq: Dict[str, int] = {}
    for tok in tokens:
        cleaned = tok.strip(".-")
        if len(cleaned) < 2 or cleaned in STOP_WORDS or cleaned.isdigit():
            continue
        freq[cleaned] = freq.get(cleaned, 0) + 1

    sorted_terms = sorted(freq.items(), key=lambda item: (-item[1], item[0]))
    return [term for term, _ in sorted_terms[:max_terms]]


def compute_job_match(resume_text: str, job_description: str) -> Dict:
    """Compare resume text and job description using TF-IDF cosine similarity and keyword matching."""
    resume_clean = (resume_text or "").strip()
    jd_clean = (job_description or "").strip()

    if not resume_clean or not jd_clean:
        raise ValueError("Both resume text and job description are required for matching.")

    # 1. TF-IDF + Cosine Similarity (unigrams + bigrams)
    try:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),
            lowercase=True,
            max_features=3000,
        )
        tfidf_matrix = vectorizer.fit_transform([resume_clean, jd_clean])
        cos_sim = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
    except ValueError:
        cos_sim = 0.0

    cosine_similarity_pct = round(max(0.0, min(100.0, cos_sim * 100.0)), 1)

    # 2. Skill & Keyword Overlap
    resume_cats = extract_categorized_skills(resume_clean)
    jd_cats = extract_categorized_skills(jd_clean)

    resume_skills = {s for vals in resume_cats.values() for s in vals}
    jd_skills = [s for vals in jd_cats.values() for s in vals]
    jd_skills_unique = list(dict.fromkeys(jd_skills))

    matched_skills = [s for s in jd_skills_unique if s in resume_skills]
    skill_gaps = [s for s in jd_skills_unique if s not in resume_skills]

    jd_keywords = _extract_meaningful_keywords(jd_clean, max_terms=25)
    jd_skill_tokens = {s.lower() for s in jd_skills_unique}
    extra_jd_keywords = [
        kw for kw in jd_keywords
        if kw not in jd_skill_tokens and not any(kw in st for st in jd_skill_tokens)
    ]
    resume_lower = resume_clean.lower()

    matched_keywords: List[str] = list(matched_skills)
    missing_keywords: List[str] = []

    for kw in extra_jd_keywords:
        in_resume = bool(re.search(rf"(?<!\w){re.escape(kw)}(?!\w)", resume_lower))
        if in_resume:
            if not any(kw == m.lower() for m in matched_keywords):
                matched_keywords.append(kw)
        else:
            missing_keywords.append(kw)

    total_jd_signals = max(1, len(jd_skills_unique) * 2 + len(extra_jd_keywords))
    matched_signal_weight = len(matched_skills) * 2 + (len(matched_keywords) - len(matched_skills))
    keyword_match_pct = round(max(0.0, min(100.0, (matched_signal_weight / total_jd_signals) * 100.0)), 1)

    # Weighted combined score (TF-IDF cosine + keyword/skill overlap)
    # Cosine similarity on raw TF-IDF documents typically ranges 0.15-0.65 for good matches,
    # so scaling cosine moderately alongside explicit keyword overlap produces an intuitive 0-100 score.
    scaled_cosine = min(100.0, cosine_similarity_pct * 1.45)
    match_percentage = round(min(100.0, 0.45 * scaled_cosine + 0.55 * keyword_match_pct), 1)

    recommendations: List[str] = []
    if skill_gaps:
        recommendations.append(
            f"Address key technical skill gaps mentioned in the JD: {', '.join(skill_gaps[:6])}."
        )
    if missing_keywords:
        recommendations.append(
            f"Weave missing domain keywords naturally into your experience/projects: {', '.join(missing_keywords[:6])}."
        )
    if match_percentage >= 75:
        recommendations.append(
            "Strong alignment! Tailor your top summary line to mirror the exact job title and primary stack."
        )
    elif match_percentage >= 50:
        recommendations.append(
            "Moderate alignment. Highlight relevant coursework or side projects using the JD's exact terminology."
        )
    else:
        recommendations.append(
            "Low match score. Consider restructuring project descriptions to emphasize the JD's required stack."
        )

    return {
        "match_percentage": match_percentage,
        "cosine_similarity_pct": cosine_similarity_pct,
        "keyword_match_pct": keyword_match_pct,
        "matched_keywords": matched_keywords[:20],
        "missing_keywords": (skill_gaps + missing_keywords)[:18],
        "skill_gaps": skill_gaps[:12],
        "recommendations": recommendations,
    }
