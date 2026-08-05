import logging

from fastapi import APIRouter, Depends, status

from app.middleware.auth_middleware import get_current_user_id
from app.models.request_models import InterviewRequest
from app.models.response_models import InterviewResponse
from app.services.gemini_service import generate_interview_questions
from app.services.supabase_service import (
    get_analysis_by_id,
    get_interview_by_analysis,
    save_interview,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/interview", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)
async def create_interview(
    body: InterviewRequest,
    user_id: str = Depends(get_current_user_id),
):
    """
    Generate a fresh set of interview questions for an existing analysis.
    Uses the stored job description + executive summary — no resume re-upload needed.
    """
    analysis = get_analysis_by_id(body.analysis_id, user_id)

    questions = generate_interview_questions(
        job_title=analysis.job_title,
        job_description=analysis.job_description,          # fixed: real JD from DB
        executive_summary=analysis.result.executive_summary,
        num_questions=body.num_questions,
    )

    interview = save_interview(
        user_id=user_id,
        analysis_id=analysis.id,
        role=analysis.job_title,
        questions=questions,
    )

    logger.info("Interview set %s created for analysis %s", interview.id, analysis.id)
    return interview


@router.get("/interview/{analysis_id}", response_model=InterviewResponse | None)
async def get_interview(
    analysis_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """
    Return the most recent interview question set for a given analysis.
    Returns null (HTTP 200) if none have been generated yet.
    """
    return get_interview_by_analysis(analysis_id, user_id)
