import re


def clean_text(text: str) -> str:
    """
    Normalize whitespace, remove control characters, and strip
    repeated blank lines from extracted PDF text.
    """
    # Remove non-printable control characters (except newlines/tabs)
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    # Collapse multiple spaces into one
    text = re.sub(r" {2,}", " ", text)
    # Collapse 3+ consecutive newlines into two
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def truncate_text(text: str, max_chars: int = 12000) -> str:
    """
    Hard-cap resume text before sending to Gemini to stay within
    context limits and keep latency predictable.
    """
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + "\n\n[Text truncated for analysis]"


def extract_job_title(job_description: str) -> str:
    """
    Best-effort extraction of job title from the first non-empty
    line of a job description. Falls back to 'Not specified'.
    """
    for line in job_description.splitlines():
        line = line.strip()
        if line and len(line) < 120:
            return line
    return "Not specified"


def extract_company_name(job_description: str) -> str | None:
    """
    Attempt to find a company name in the first 500 characters
    using simple heuristics. Returns None if not found.
    """
    head = job_description[:500]
    # Look for "at <Company>" or "@ <Company>" patterns
    match = re.search(r"(?:at|@)\s+([A-Z][A-Za-z0-9&.,\s]{2,40})", head)
    if match:
        return match.group(1).strip().rstrip(".,")
    return None
