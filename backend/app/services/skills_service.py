import re
from typing import Dict, List, Tuple


SKILL_TAXONOMY: Dict[str, List[Tuple[str, str]]] = {
    "Programming Languages": [
        ("Python", r"\bpython\b"),
        ("JavaScript", r"\bjavascript\b"),
        ("TypeScript", r"\btypescript\b"),
        ("Java", r"\bjava\b"),
        ("C++", r"(?<![a-zA-Z0-9])c\+\+(?![a-zA-Z0-9])"),
        ("C#", r"(?<![a-zA-Z0-9])c#(?![a-zA-Z0-9])"),
        ("C", r"(?<![a-zA-Z0-9\+\.#])c(?![a-zA-Z0-9\+\.#])"),
        ("Go", r"\b(?:golang|Go)\b"),
        ("Rust", r"\brust\b"),
        ("PHP", r"\bphp\b"),
        ("SQL", r"\bsql\b"),
        ("Kotlin", r"\bkotlin\b"),
        ("Swift", r"\bswift\b"),
        ("R", r"(?<![a-zA-Z0-9])R(?![a-zA-Z0-9])"),
    ],
    "Frontend Technologies": [
        ("React", r"\breact(?:\.js|js)?\b"),
        ("HTML5", r"\bhtml5?\b"),
        ("CSS3", r"\bcss3?\b"),
        ("Tailwind CSS", r"\btailwind(?:\s*css)?\b"),
        ("Next.js", r"\bnext(?:\.js|js)\b"),
        ("Vue.js", r"\bvue(?:\.js|js)?\b"),
        ("Angular", r"\bangular\b"),
        ("Redux", r"\bredux\b"),
        ("Bootstrap", r"\bbootstrap\b"),
        ("Vite", r"\bvite\b"),
        ("Sass", r"\b(?:sass|scss)\b"),
    ],
    "Backend Technologies": [
        ("FastAPI", r"\bfastapi\b"),
        ("Node.js", r"\bnode(?:\.js|js)\b"),
        ("Express.js", r"\bexpress(?:\.js|js)?\b"),
        ("Django", r"\bdjango\b"),
        ("Flask", r"\bflask\b"),
        ("Spring Boot", r"\bspring\s*boot\b"),
        ("REST APIs", r"\brest(?:ful)?\s*api(?:s)?\b"),
        ("GraphQL", r"\bgraphql\b"),
        ("Microservices", r"\bmicroservices?\b"),
        ("ASP.NET", r"\basp\.net\b"),
    ],
    "Databases": [
        ("MongoDB", r"\bmongodb\b"),
        ("PostgreSQL", r"\bpostgres(?:ql)?\b"),
        ("MySQL", r"\bmysql\b"),
        ("SQLite", r"\bsqlite\b"),
        ("Redis", r"\bredis\b"),
        ("Firebase", r"\bfirebase\b"),
        ("Oracle", r"\boracle\b"),
        ("DynamoDB", r"\bdynamodb\b"),
    ],
    "Frameworks & AI/ML": [
        ("Scikit-learn", r"\bscikit-learn\b|\bsklearn\b"),
        ("Pandas", r"\bpandas\b"),
        ("NumPy", r"\bnumpy\b"),
        ("TensorFlow", r"\btensorflow\b"),
        ("PyTorch", r"\bpytorch\b"),
        ("NLP", r"\bnlp\b|\bnatural\s+language\s+processing\b"),
        ("TF-IDF", r"\btf-?idf\b"),
        ("LangChain", r"\blangchain\b"),
        ("OpenCV", r"\bopencv\b"),
        ("Pandas/Data Analysis", r"\bdata\s+analysis\b"),
    ],
    "Tools & DevOps": [
        ("Git", r"\bgit\b"),
        ("GitHub", r"\bgithub\b"),
        ("Docker", r"\bdocker\b"),
        ("Kubernetes", r"\bkubernetes\b|\bk8s\b"),
        ("AWS", r"\baws\b|\bamazon\s+web\s+services\b"),
        ("Azure", r"\bazure\b"),
        ("GCP", r"\bgcp\b|\bgoogle\s+cloud\b"),
        ("Linux", r"\blinux\b"),
        ("CI/CD", r"\bci\s*/\s*cd\b"),
        ("Postman", r"\bpostman\b"),
        ("VS Code", r"\bvs\s*code\b|\bvisual\s+studio\s+code\b"),
        ("Jira", r"\bjira\b"),
    ],
    "Soft Skills": [
        ("Problem Solving", r"\bproblem[\s-]+solving\b"),
        ("Communication", r"\bcommunication\b"),
        ("Teamwork", r"\bteamwork\b|\bcollaboration\b|\bcollaborative\b"),
        ("Leadership", r"\bleadership\b|\bled\b"),
        ("Agile / Scrum", r"\bagile\b|\bscrum\b"),
        ("Time Management", r"\btime\s+management\b"),
        ("Critical Thinking", r"\bcritical\s+thinking\b"),
        ("Adaptability", r"\badaptability\b|\badaptable\b"),
    ],
}

DOMAIN_CORE_SKILLS: Dict[str, List[str]] = {
    "Full-Stack Web Development": [
        "Python", "JavaScript", "TypeScript", "React", "FastAPI", "Node.js",
        "REST APIs", "MongoDB", "PostgreSQL", "Git", "Docker",
    ],
    "Data Science & AI/ML": [
        "Python", "SQL", "Scikit-learn", "Pandas", "NumPy", "NLP",
        "TF-IDF", "TensorFlow", "PyTorch", "Git", "Docker",
    ],
    "Backend Engineering": [
        "Python", "Java", "FastAPI", "Django", "REST APIs", "PostgreSQL",
        "MongoDB", "Redis", "Docker", "Git", "CI/CD",
    ],
    "Frontend Engineering": [
        "JavaScript", "TypeScript", "React", "HTML5", "CSS3", "Tailwind CSS",
        "Next.js", "Redux", "REST APIs", "Git",
    ],
}


def extract_categorized_skills(text: str) -> Dict[str, List[str]]:
    """Extract matched skills grouped by category using regex patterns."""
    categories: Dict[str, List[str]] = {}
    if not text:
        return {cat: [] for cat in SKILL_TAXONOMY}

    for category, entries in SKILL_TAXONOMY.items():
        found: List[str] = []
        for display_name, pattern in entries:
            # Keep case sensitivity for single-letter 'R' and 'Go' to prevent English word false positives
            flags = 0 if display_name in {"R", "Go"} else re.IGNORECASE
            if re.search(pattern, text, flags=flags):
                found.append(display_name)
        categories[category] = found

    return categories


def infer_domain(categories: Dict[str, List[str]]) -> str:
    """Infer primary engineering domain from detected skill distribution."""
    ai_count = len(categories.get("Frameworks & AI/ML", []))
    fe_count = len(categories.get("Frontend Technologies", []))
    be_count = len(categories.get("Backend Technologies", [])) + len(categories.get("Databases", []))

    if ai_count >= 2 and ai_count >= fe_count:
        return "Data Science & AI/ML"
    if fe_count >= 2 and be_count >= 2:
        return "Full-Stack Web Development"
    if be_count > fe_count and be_count >= 2:
        return "Backend Engineering"
    if fe_count >= 2:
        return "Frontend Engineering"
    return "Full-Stack Web Development"


def analyze_skills(text: str, jd_text: str = "") -> Dict:
    """Produce full skills analysis including categories, missing skills, and improvement advice."""
    categories = extract_categorized_skills(text)
    detected_all: List[str] = []
    for cat_skills in categories.values():
        for skill in cat_skills:
            if skill not in detected_all:
                detected_all.append(skill)

    domain = infer_domain(categories)
    target_pool = list(DOMAIN_CORE_SKILLS.get(domain, DOMAIN_CORE_SKILLS["Full-Stack Web Development"]))

    # Include JD-mentioned skills at the front of missing skills if a JD was supplied
    if jd_text.strip():
        jd_categories = extract_categorized_skills(jd_text)
        jd_skills = [s for vals in jd_categories.values() for s in vals]
        for s in reversed(jd_skills):
            if s not in target_pool:
                target_pool.insert(0, s)

    missing_skills = [skill for skill in target_pool if skill not in detected_all][:8]

    skills_to_improve: List[str] = []
    if len(categories.get("Databases", [])) == 0:
        skills_to_improve.append("Add explicit database experience (e.g., PostgreSQL, MongoDB, or MySQL).")
    if len(categories.get("Tools & DevOps", [])) < 2:
        skills_to_improve.append("Include developer workflow & deployment tools such as Git, Docker, or CI/CD.")
    if len(categories.get("Soft Skills", [])) == 0:
        skills_to_improve.append("Highlight collaboration, communication, or agile leadership in project/work bullets.")
    if not categories.get("Programming Languages"):
        skills_to_improve.append("List core programming languages clearly inside a dedicated Technical Skills section.")
    if not skills_to_improve:
        skills_to_improve.append(
            f"Deepen measurable project evidence for {domain} skills (benchmarks, latency, test coverage)."
        )

    return {
        "detected_skills": detected_all,
        "missing_skills": missing_skills,
        "categories": categories,
        "skills_to_improve": skills_to_improve,
        "inferred_domain": domain,
    }
