import logging

from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException, status

from app.middleware.auth_middleware import get_current_user_id
from app.models.response_models import AnalysisResponse
from app.services.pdf_parser import extract_text_from_pdf
from app.services.ats_scorer import compute_keyword_overlap
from app.services.gemini_service import analyze_resume
from app.services.supabase_service import save_analysis
from app.utils.text_utils import extract_job_title, extract_company_name

logger = logging.getLogger(__name__)

router = APIRouter()

_ALLOWED_CONTENT_TYPES = {"application/pdf", "application/octet-stream"}


@router.post("/analyze", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
async def analyze(
    resume: UploadFile = File(..., description="Resume PDF file"),
    job_description: str = Form(..., min_length=50, description="Paste the job description text"),
    user_id: str = Depends(get_current_user_id),
):
    """
    Accept a resume PDF + job description, run ATS scoring and AI analysis,
    persist the result, and return the structured report.

    The PDF bytes are read into memory, text is extracted, then the bytes
    are discarded — nothing is written to disk or stored in the database.
    """
    # --- Validate file type ---
    if resume.content_type not in _ALLOWED_CONTENT_TYPES and not (
        resume.filename or ""
    ).lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are accepted.",
        )

    # --- Read bytes into memory ---
    file_bytes = await resume.read()
    resume_filename = resume.filename or "resume.pdf"

    # --- Extract text (bytes discarded after this call) ---
    resume_text = extract_text_from_pdf(file_bytes)
    del file_bytes  # explicit discard

    # --- Deterministic ATS score + keyword overlap ---
    ats_score, matching_skills, missing_keywords = compute_keyword_overlap(
        resume_text, job_description
    )

    # --- Deep AI analysis ---
    result = analyze_resume(
        resume_text=resume_text,
        job_description=job_description,
        ats_score=ats_score,
        matching_skills=matching_skills,
        missing_keywords=missing_keywords,
    )

    # --- Metadata extraction ---
    job_title = extract_job_title(job_description)
    company_name = extract_company_name(job_description)

    # --- Persist (no resume text stored — only the analysis result) ---
    analysis = save_analysis(
        user_id=user_id,
        resume_filename=resume_filename,
        job_title=job_title,
        company_name=company_name,
        job_description=job_description,
        result=result,
    )

    logger.info("Analysis %s created for user %s", analysis.id, user_id)
    return analysis
