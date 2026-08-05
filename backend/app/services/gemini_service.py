import json
import logging

from pydantic import BaseModel
from google import genai
from google.genai import types
from fastapi import HTTPException, status

from app.config import get_settings
from app.models.response_models import AnalysisResult, InterviewQuestion

logger = logging.getLogger(__name__)
settings = get_settings()

# Gemini 2.5 Flash — free tier: 10 RPM, 500K TPD input, 1M TPM
# Use lazy init so the client is created once on first call, not at import time
_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=settings.gemini_api_key)
    return _client


_MODEL = "gemini-2.5-flash"

# ---------------------------------------------------------------------------
# Prompt templates
# ---------------------------------------------------------------------------

_ANALYSIS_PROMPT = """\
You are an expert ATS analyst and career coach.
Analyze the resume against the job description and return ONLY a valid JSON object.
No markdown fences, no preamble, no explanation — raw JSON only.

Job Description:
{job_description}

Resume Text:
{resume_text}

Pre-computed keyword data (embed these exact values in your response):
- ATS score: {ats_score}
- Matching skills: {matching_skills}
- Missing keywords: {missing_keywords}

Return a JSON object with EXACTLY these keys:
{{
  "placement_score": <integer 0-100; holistic readiness — consider experience depth, \
education fit, project quality, and real-world fit, NOT just keyword frequency>,
  "executive_summary": "<2-3 sentence professional summary of candidate fit for this role>",
  "strengths": ["<specific strength 1>", "<specific strength 2>", "<specific strength 3>", \
"<specific strength 4>", "<specific strength 5>"],
  "weaknesses": ["<specific weakness 1>", "<specific weakness 2>", "<specific weakness 3>"],
  "improvement_suggestions": ["<concrete action 1>", "<concrete action 2>", \
"<concrete action 3>", "<concrete action 4>", "<concrete action 5>"],
  "recommended_roles": ["<role 1>", "<role 2>", "<role 3>", "<role 4>"]
}}

Rules:
- placement_score must differ meaningfully from ats_score
- Every strength/weakness must be specific to THIS resume and THIS job — no generic advice
- Suggestions must be concrete: bad = "Improve your resume", \
good = "Quantify your internship impact with metrics (e.g. reduced load time by 30%)"
- Recommended roles should be realistic adjacent titles based on the candidate's actual skills\
"""

_INTERVIEW_PROMPT = """\
You are a senior technical recruiter and interview coach.
Generate exactly {num_questions} interview questions for the role and candidate below.
Return ONLY a valid JSON object. No markdown, no preamble.

Role: {job_title}

Job Description:
{job_description}

Candidate Profile:
{executive_summary}

Return:
{{
  "questions": [
    {{
      "question": "<full interview question>",
      "category": "<behavioral|technical|situational>",
      "difficulty": "<easy|medium|hard>",
      "tip": "<one sentence answering tip>"
    }}
  ]
}}

Distribution: ~40% behavioral, ~40% technical, ~20% situational.
Difficulty mix: ~30% easy, ~50% medium, ~20% hard.
All questions must be specific to the role and candidate — zero generic filler.\
"""


# ---------------------------------------------------------------------------
# Structured output schemas (mirror app/models/response_models.py)
# ---------------------------------------------------------------------------

class _GeminiAnalysisSchema(BaseModel):
    """Schema for the analysis call — passed directly as response_schema."""
    placement_score: int
    executive_summary: str
    strengths: list[str]
    weaknesses: list[str]
    improvement_suggestions: list[str]
    recommended_roles: list[str]


class _GeminiInterviewQuestion(BaseModel):
    question: str
    category: str
    difficulty: str
    tip: str


class _GeminiInterviewSchema(BaseModel):
    """Schema for the interview call — passed directly as response_schema."""
    questions: list[_GeminiInterviewQuestion]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _call_gemini(prompt: str, response_schema: type[BaseModel]) -> dict:
    """
    Single synchronous Gemini 2.5 Flash call using structured output.

    response_schema is passed directly to GenerateContentConfig so the SDK
    enforces valid, schema-conformant JSON server-side — this removes the
    need for markdown-fence stripping, json.loads(), or truncation repair.

    max_output_tokens is raised to 4096 since the previous 2048 ceiling was
    the root cause of truncated JSON on the analysis call (5 strengths +
    3 weaknesses + 5 suggestions + 4 roles + summary can exceed 2048 tokens).
    """
    try:
        response = _get_client().models.generate_content(
            model=_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.4,
                max_output_tokens=4096,
                response_mime_type="application/json",
                response_schema=response_schema,
            ),
        )
    except Exception as e:
        logger.error("Gemini API error: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI service is temporarily unavailable. Please try again.",
        )

    # response.parsed is the SDK's already-validated instance of response_schema.
    # Falling back to manual validation only if .parsed is unexpectedly absent
    # (e.g. SDK version differences) — never falls back to raw string parsing.
    parsed = getattr(response, "parsed", None)
    if parsed is None:
        logger.error(
            "Gemini returned no parsed structured output. raw text[:400]: %s",
            getattr(response, "text", "")[:400],
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI returned an unexpected format. Please try again.",
        )

    return parsed.model_dump()


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

def analyze_resume(
    resume_text: str,
    job_description: str,
    ats_score: int,
    matching_skills: list[str],
    missing_keywords: list[str],
) -> AnalysisResult:
    """
    Deep qualitative analysis via Gemini 2.5 Flash, using structured output
    (response_schema=_GeminiAnalysisSchema) so the model is constrained to
    emit valid JSON matching the schema — no manual parsing required.

    Pre-computed ATS score and keyword lists are injected so Gemini
    focuses entirely on qualitative insight rather than re-doing keyword math.

    Free-tier cost per call: ~2–4K input tokens + ~500-800 output tokens.
    """
    prompt = _ANALYSIS_PROMPT.format(
        job_description=job_description[:4000],
        resume_text=resume_text[:6000],
        ats_score=ats_score,
        matching_skills=json.dumps(matching_skills),
        missing_keywords=json.dumps(missing_keywords),
    )

    data = _call_gemini(prompt, _GeminiAnalysisSchema)

    return AnalysisResult(
        ats_score=ats_score,
        placement_score=max(0, min(100, int(data.get("placement_score", 0)))),
        executive_summary=data.get("executive_summary", ""),
        matching_skills=matching_skills,
        missing_keywords=missing_keywords,
        strengths=data.get("strengths", []),
        weaknesses=data.get("weaknesses", []),
        improvement_suggestions=data.get("improvement_suggestions", []),
        recommended_roles=data.get("recommended_roles", []),
    )


def generate_interview_questions(
    job_title: str,
    job_description: str,
    executive_summary: str,
    num_questions: int = 10,
) -> list[InterviewQuestion]:
    """
    Generate role-specific interview questions from stored analysis context,
    using structured output (response_schema=_GeminiInterviewSchema).
    Uses the stored job description so questions are grounded in real requirements.

    Free-tier cost per call: ~1.5–3K input tokens + ~800-1200 output tokens.
    """
    prompt = _INTERVIEW_PROMPT.format(
        num_questions=num_questions,
        job_title=job_title,
        job_description=job_description[:3000],
        executive_summary=executive_summary,
    )

    data = _call_gemini(prompt, _GeminiInterviewSchema)
    questions_raw = data.get("questions", [])

    questions: list[InterviewQuestion] = []
    for q in questions_raw:
        try:
            questions.append(InterviewQuestion(**q))
        except Exception as e:
            logger.warning("Skipped malformed question: %s | error: %s", q, str(e))

    if not questions:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not generate valid interview questions. Please try again.",
        )

    return questions