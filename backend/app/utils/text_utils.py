import re
from typing import List


STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were",
    "will", "with", "we", "you", "your", "our", "this", "these", "those", "their",
    "they", "them", "can", "could", "should", "would", "may", "might", "must",
    "about", "above", "across", "after", "all", "also", "any", "because", "been",
    "before", "being", "between", "both", "but", "do", "does", "doing", "done",
    "during", "each", "etc", "every", "few", "get", "had", "having", "he", "her",
    "here", "him", "his", "how", "if", "into", "just", "like", "make", "many",
    "more", "most", "much", "my", "need", "new", "no", "not", "now", "only",
    "other", "out", "over", "own", "per", "same", "see", "she", "so", "some",
    "such", "than", "then", "there", "through", "under", "up", "use", "used",
    "using", "very", "want", "well", "what", "when", "where", "which", "while",
    "who", "why", "within", "without", "work", "working", "role", "position",
    "candidate", "looking", "team", "ability", "strong", "good", "knowledge",
    "experience", "years", "year", "plus", "preferred", "required", "skills",
    "responsibilities", "qualifications", "requirements", "job", "description",
}


def normalize_whitespace(text: str) -> str:
    """Collapse noisy spacing while keeping line breaks meaningful for section parsing."""
    if not text:
        return ""
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.replace("\r\n", "\n").split("\n")]
    cleaned_lines: List[str] = []
    blank_streak = 0
    for line in lines:
        if not line:
            blank_streak += 1
            if blank_streak <= 1:
                cleaned_lines.append("")
        else:
            blank_streak = 0
            cleaned_lines.append(line)
    return "\n".join(cleaned_lines).strip()


def split_meaningful_lines(text: str) -> List[str]:
    """Return non-empty trimmed lines from text."""
    return [line.strip() for line in normalize_whitespace(text).split("\n") if line.strip()]


def extract_bullet_lines(text: str) -> List[str]:
    """Extract bulleted or sentence-like achievement lines from a resume."""
    bullets: List[str] = []
    for raw_line in split_meaningful_lines(text):
        stripped = re.sub(r"^[\u2022\u25cf\u25aa\-\*\•\◦\▪]+\s*", "", raw_line).strip()
        if len(stripped.split()) >= 5 and "@" not in stripped:
            if raw_line != stripped or re.match(r"^[A-Z][a-z]+ed\b|^[A-Z][a-z]+ing\b", stripped):
                bullets.append(stripped)
    return bullets
