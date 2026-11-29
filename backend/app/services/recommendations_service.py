import re
from typing import Dict, List

from app.services.ats_service import ACTION_VERBS
from app.utils.text_utils import extract_bullet_lines


ROLE_BLUEPRINTS: Dict[str, List[str]] = {
    "Full-Stack Software Developer": ["React", "JavaScript", "TypeScript", "Python", "FastAPI", "Node.js", "MongoDB", "PostgreSQL", "Git"],
    "Backend Python / FastAPI Engineer": ["Python", "FastAPI", "Django", "REST APIs", "PostgreSQL", "MongoDB", "Docker", "Git"],
    "Frontend React Developer": ["React", "JavaScript", "TypeScript", "HTML5", "CSS3", "Tailwind CSS", "Vite", "Git"],
    "AI / NLP Engineer": ["Python", "Scikit-learn", "NLP", "TF-IDF", "Pandas", "NumPy", "FastAPI", "Docker"],
    "Software Engineer (Fresher / MCA)": ["Python", "Java", "JavaScript", "SQL", "Git", "REST APIs", "Problem Solving"],
}

WEAK_STARTERS = ("worked on", "helped with", "responsible for", "did ", "assisted ", "made ", "was part of")


def generate_recommendations(
    raw_text: str,
    parsed_resume: Dict,
    skills_analysis: Dict,
    job_description: str = "",
) -> Dict:
    """Generate practical, resume-specific recommendations without generic filler."""
    bullets = extract_bullet_lines(raw_text)
    weak_bullet_improvements: List[Dict[str, str]] = []

    for bullet in bullets:
        lower = bullet.lower()
        first_word = lower.split()[0].strip(",.") if lower.split() else ""
        has_number = bool(re.search(r"\d", bullet))
        starts_weak = any(lower.startswith(phrase) for phrase in WEAK_STARTERS)
        lacks_action = first_word not in ACTION_VERBS

        if starts_weak or (lacks_action and not has_number) or (len(bullet.split()) < 7 and not has_number):
            if starts_weak:
                issue = "Starts with a passive responsibility phrase instead of an ownership action verb."
                suggestion = (
                    f"Start with a concrete verb (e.g., 'Engineered', 'Implemented', 'Optimized') "
                    f"and add measurable scope/impact to: \"{bullet[:90]}...\""
                    if len(bullet) > 90
                    else f"Replace passive opener with 'Engineered' or 'Implemented' and quantify the result of: \"{bullet}\""
                )
            elif not has_number:
                issue = "Missing measurable outcome or scale (latency, %, users, records, or speed)."
                suggestion = (
                    "Add quantifiable evidence—such as response time improved (%), dataset/user size, "
                    "or error reduction—to prove real-world impact."
                )
            else:
                issue = "Bullet phrasing can start with a stronger past-tense action verb."
                suggestion = "Lead directly with a strong verb like 'Built', 'Architected', 'Automated', or 'Reduced'."

            weak_bullet_improvements.append(
                {
                    "original": bullet[:180],
                    "issue": issue,
                    "suggestion": suggestion,
                }
            )
        if len(weak_bullet_improvements) >= 5:
            break

    # Missing sections check
    sections_found = set(parsed_resume.get("sections_found", []))
    missing_sections: List[str] = []
    if "summary" not in sections_found and not parsed_resume.get("summary_text"):
        missing_sections.append("Professional Summary")
    if "skills" not in sections_found:
        missing_sections.append("Technical Skills")
    if "experience" not in sections_found and not parsed_resume.get("work_experience"):
        missing_sections.append("Work Experience / Internships")
    if "projects" not in sections_found and not parsed_resume.get("projects"):
        missing_sections.append("Projects")
    if "education" not in sections_found and not parsed_resume.get("education"):
        missing_sections.append("Education")
    if "certifications" not in sections_found and not parsed_resume.get("certifications"):
        missing_sections.append("Certifications")

    # Relevant skills
    relevant_skills = list(skills_analysis.get("missing_skills", []))[:8]

    # Suggest tailored portfolio projects based on actual detected stack & gaps
    detected_set = set(skills_analysis.get("detected_skills", []))
    suggested_projects: List[str] = []
    if "React" in detected_set and "FastAPI" not in detected_set:
        suggested_projects.append(
            "Build a full-stack React + FastAPI REST service with JWT auth, validation, and live Swagger docs."
        )
    if "Python" in detected_set and "Docker" not in detected_set:
        suggested_projects.append(
            "Containerize an existing Python API with Docker + GitHub Actions CI/CD to demonstrate deployment readiness."
        )
    if "NLP" not in detected_set and "Scikit-learn" not in detected_set:
        suggested_projects.append(
            "Add an applied ML/NLP project (e.g., TF-IDF search or text classification) with precision/recall metrics."
        )
    if not any(db in detected_set for db in ("PostgreSQL", "MongoDB", "MySQL")):
        suggested_projects.append(
            "Create a database-backed CRUD + analytics dashboard using PostgreSQL or MongoDB with indexing."
        )
    if not suggested_projects:
        suggested_projects.append(
            "Publish an end-to-end production-ready project with unit tests, architecture diagram, and live benchmark metrics."
        )

    # Professional summary coaching
    summary_text = (parsed_resume.get("summary_text") or "").strip()
    summary_improvements: List[str] = []
    domain = skills_analysis.get("inferred_domain", "Software Engineering")
    top_skills = ", ".join(parsed_resume.get("technical_skills", [])[:5]) or "your core stack"
    if not summary_text:
        summary_improvements.append(
            f"Add a 2–3 line Professional Summary at the top targeting {domain} roles, highlighting {top_skills}."
        )
    else:
        if len(summary_text.split()) < 22:
            summary_improvements.append(
                "Expand your summary slightly (35–55 words) to state your target role, core stack, and strongest measurable achievement."
            )
        if not re.search(r"\d", summary_text):
            summary_improvements.append(
                "Include at least one concrete metric in your summary (e.g., projects shipped, years/months of experience, or performance gain)."
            )
        if not summary_improvements:
            summary_improvements.append(
                "Your summary is well-scoped. Customize the first phrase to match each target job title before applying."
            )

    if job_description.strip():
        summary_improvements.append(
            "Align your summary keywords directly with the target job description's top 3 required skills."
        )

    # Suitable job roles ranked by actual overlap
    suitable_job_roles: List[Dict] = []
    for role_name, required_skills in ROLE_BLUEPRINTS.items():
        overlap = sum(1 for skill in required_skills if skill in detected_set)
        fit_score = max(25, min(98, round((overlap / len(required_skills)) * 100)))
        suitable_job_roles.append({"role": role_name, "fit_score": fit_score})

    suitable_job_roles.sort(key=lambda r: r["fit_score"], reverse=True)

    return {
        "weak_bullet_improvements": weak_bullet_improvements,
        "missing_sections": missing_sections,
        "relevant_skills": relevant_skills,
        "suggested_projects": suggested_projects[:4],
        "summary_improvements": summary_improvements,
        "suitable_job_roles": suitable_job_roles[:4],
    }
