import re
from typing import Dict, List

from app.services.matcher_service import compute_job_match
from app.utils.text_utils import extract_bullet_lines, split_meaningful_lines


ACTION_VERBS = {
    "built", "developed", "designed", "implemented", "architected", "engineered",
    "created", "launched", "optimized", "automated", "reduced", "increased",
    "improved", "integrated", "deployed", "led", "managed", "streamlined",
    "analyzed", "tested", "refactored", "migrated", "delivered", "collaborated",
}


def evaluate_ats_score(raw_text: str, parsed_resume: Dict, skills_analysis: Dict, job_description: str = "") -> Dict:
    """Compute an explainable 0-100 estimated ATS readiness score."""
    lines = split_meaningful_lines(raw_text)
    words = raw_text.split()
    word_count = len(words)

    strengths: List[str] = []
    weaknesses: List[str] = []
    suggestions: List[str] = []

    # 1. Contact & Identity (10 pts)
    contact_score = 0.0
    if parsed_resume.get("full_name"):
        contact_score += 3.0
    if parsed_resume.get("email"):
        contact_score += 4.0
    else:
        weaknesses.append("Email address not clearly detected.")
        suggestions.append("Place a clear professional email address in the header.")
    if parsed_resume.get("phone"):
        contact_score += 3.0
    else:
        suggestions.append("Include a reachable phone number in the contact header.")

    if contact_score >= 9:
        strengths.append("Complete candidate contact header (name, email, phone).")

    # 2. Resume Sections (20 pts)
    sections_found = set(parsed_resume.get("sections_found", []))
    section_score = 0.0
    if "education" in sections_found or parsed_resume.get("education"):
        section_score += 5.0
    else:
        weaknesses.append("Education section missing or unclear.")
        suggestions.append("Add a dedicated Education heading with degree, institution, and graduation year.")

    if "skills" in sections_found:
        section_score += 5.0
    else:
        suggestions.append("Add an explicit 'Technical Skills' section for fast ATS keyword parsing.")

    if "experience" in sections_found or parsed_resume.get("work_experience"):
        section_score += 5.0
    if "projects" in sections_found or parsed_resume.get("projects"):
        section_score += 5.0

    if not parsed_resume.get("work_experience") and not parsed_resume.get("projects"):
        weaknesses.append("Neither Work Experience nor Projects sections were clearly detected.")
        suggestions.append("Include Work Experience, Internships, or Projects headings with bulleted achievements.")
    elif section_score >= 15:
        strengths.append("Well-structured standard ATS section headings.")

    # 3. Skills Coverage (25 pts)
    tech_count = len(parsed_resume.get("technical_skills", []))
    soft_count = len(parsed_resume.get("soft_skills", []))
    skills_score = min(20.0, tech_count * 2.0) + min(5.0, soft_count * 1.5)
    if tech_count >= 8:
        strengths.append(f"Strong technical stack coverage ({tech_count} recognized technical skills).")
    elif tech_count < 4:
        weaknesses.append("Low density of recognized technical skills.")
        suggestions.append("Explicitly name languages, frameworks, databases, and tools you used in each project.")

    # 4. Experience, Projects & Quantifiable Impact (25 pts)
    bullets = extract_bullet_lines(raw_text)
    metrics_matches = re.findall(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\s*(?:users|ms|x|hours|days|projects|clients)\b", raw_text, re.IGNORECASE)
    action_hits = sum(
        1 for b in bullets if b.split() and b.split()[0].lower().strip(",.") in ACTION_VERBS
    )

    exp_score = 0.0
    exp_score += min(10.0, (len(parsed_resume.get("work_experience", [])) + len(parsed_resume.get("projects", []))) * 1.5)
    exp_score += min(8.0, len(metrics_matches) * 2.5)
    exp_score += min(7.0, action_hits * 1.5)

    if len(metrics_matches) >= 2:
        strengths.append("Includes quantified results and measurable impact metrics.")
    else:
        weaknesses.append("Few or no quantified metrics (e.g., %, latency reduction, users served).")
        suggestions.append("Quantify impact in bullets (e.g., 'Reduced API response time by 35%').")

    # 5. Formatting & Length (10 pts)
    fmt_score = 0.0
    if 200 <= word_count <= 950:
        fmt_score += 6.0
        strengths.append(f"Ideal resume length ({word_count} words) for concise ATS screening.")
    elif 120 <= word_count < 200 or 950 < word_count <= 1300:
        fmt_score += 4.0
        suggestions.append("Aim for 350–750 words for a crisp 1–2 page technical resume.")
    else:
        fmt_score += 2.0
        weaknesses.append(f"Resume length ({word_count} words) is outside the ideal 250–900 word range.")

    if len(lines) >= 15 and len(bullets) >= 3:
        fmt_score += 4.0
    else:
        fmt_score += 1.5
        suggestions.append("Use clean bullet points instead of dense paragraphs for readability.")

    # 6. Job Description Relevance or Keyword Richness (10 pts)
    if job_description.strip():
        jd_match = compute_job_match(raw_text, job_description)
        jd_score = round((jd_match["match_percentage"] / 100.0) * 10.0, 1)
        jd_reason = (
            f"Matched {jd_match['match_percentage']}% overall against the provided job description "
            f"({len(jd_match['matched_keywords'])} matched keywords)."
        )
        if jd_match["match_percentage"] < 55:
            weaknesses.append("Moderate-to-low keyword alignment with the target job description.")
            suggestions.append(
                "Incorporate missing job description keywords naturally: "
                + ", ".join(jd_match["missing_keywords"][:5])
            )
    else:
        # Baseline keyword diversity when no JD is provided
        diversity = len([cat for cat, items in skills_analysis.get("categories", {}).items() if items])
        jd_score = min(10.0, round(diversity * 1.6, 1))
        jd_reason = "No job description supplied; scored on cross-category keyword diversity."
        suggestions.append("Paste a target job description in JD Matching to measure role-specific alignment.")

    breakdown = [
        {
            "category": "Contact Info",
            "score": round(contact_score, 1),
            "max_score": 10.0,
            "reason": "Checks presence of candidate name, email, and phone number.",
        },
        {
            "category": "Resume Sections",
            "score": round(section_score, 1),
            "max_score": 20.0,
            "reason": f"Detected sections: {', '.join(sections_found) if sections_found else 'Minimal headers'}.",
        },
        {
            "category": "Skills Coverage",
            "score": round(skills_score, 1),
            "max_score": 25.0,
            "reason": f"Identified {tech_count} technical skills and {soft_count} soft skills.",
        },
        {
            "category": "Impact & Bullets",
            "score": round(exp_score, 1),
            "max_score": 25.0,
            "reason": f"Found {action_hits} action-verb bullets and {len(metrics_matches)} quantified metrics.",
        },
        {
            "category": "Formatting & Length",
            "score": round(fmt_score, 1),
            "max_score": 10.0,
            "reason": f"Document has {word_count} words across {len(lines)} lines.",
        },
        {
            "category": "JD Relevance",
            "score": round(jd_score, 1),
            "max_score": 10.0,
            "reason": jd_reason,
        },
    ]

    overall_score = round(min(100.0, sum(item["score"] for item in breakdown)), 1)

    if overall_score >= 80:
        summary = "Your resume has strong structure, technical skill coverage, and measurable achievements."
    elif overall_score >= 60:
        summary = "Solid foundation with clear room to boost quantified impact and role-specific keywords."
    else:
        summary = "Key sections, technical skills, or quantified project bullets need strengthening for ATS readiness."

    return {
        "overall_score": overall_score,
        "breakdown": breakdown,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "suggestions": suggestions,
        "summary": summary,
        "disclaimer": (
            "Estimated ATS readiness score generated by ResumeIQ's transparent NLP heuristic rubric. "
            "It is not an official score from any employer's proprietary ATS."
        ),
    }
