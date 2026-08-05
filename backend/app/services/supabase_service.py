import logging

from fastapi import HTTPException, status
from supabase import create_client, Client

from app.config import get_settings
from app.models.response_models import (
    AnalysisResponse,
    AnalysisListItem,
    AnalysisResult,
    InterviewQuestion,
    InterviewResponse,
)

logger = logging.getLogger(__name__)
settings = get_settings()

# Service role client — bypasses RLS for trusted server-side writes/reads
_supabase: Client = create_client(
    settings.supabase_url,
    settings.supabase_service_role_key,
)


# ---------------------------------------------------------------------------
# Analysis CRUD
# ---------------------------------------------------------------------------

def save_analysis(
    user_id: str,
    resume_filename: str,
    job_title: str,
    company_name: str | None,
    job_description: str,
    result: AnalysisResult,
) -> AnalysisResponse:
    """Persist analysis result. Resume text is never stored."""
    row = {
        "user_id": user_id,
        "resume_filename": resume_filename,
        "job_title": job_title,
        "company_name": company_name,
        "job_description": job_description,   # stored for interview re-use
        "ats_score": result.ats_score,
        "placement_score": result.placement_score,
        "executive_summary": result.executive_summary,
        "result_json": result.model_dump(),
    }

    try:
        resp = _supabase.table("analyses").insert(row).execute()
    except Exception as e:
        logger.error("Supabase insert error: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save analysis. Please try again.",
        )

    if not resp.data:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Analysis saved but no record returned.",
        )

    saved = resp.data[0]
    return _row_to_analysis_response(saved, result)


def get_analysis_by_id(analysis_id: str, user_id: str) -> AnalysisResponse:
    """Fetch a single analysis scoped to the requesting user."""
    try:
        resp = (
            _supabase.table("analyses")
            .select("*")
            .eq("id", analysis_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )
    except Exception as e:
        logger.error("Supabase fetch error (id=%s): %s", analysis_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found.",
        )

    row = resp.data
    result = AnalysisResult(**row["result_json"])
    return _row_to_analysis_response(row, result)


def get_user_analyses(user_id: str, limit: int = 20) -> list[AnalysisListItem]:
    """Return summary rows for dashboard/history, newest first."""
    try:
        resp = (
            _supabase.table("analyses")
            .select(
                "id, job_title, company_name, ats_score, "
                "placement_score, executive_summary, created_at"
            )
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
    except Exception as e:
        logger.error("Supabase list error (user=%s): %s", user_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve analysis history.",
        )

    return [AnalysisListItem(**row) for row in (resp.data or [])]


def delete_analysis(analysis_id: str, user_id: str) -> None:
    """Hard-delete an analysis record, scoped to the requesting user."""
    try:
        _supabase.table("analyses").delete().eq("id", analysis_id).eq("user_id", user_id).execute()
    except Exception as e:
        logger.error("Supabase delete error (id=%s): %s", analysis_id, str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete analysis.",
        )


# ---------------------------------------------------------------------------
# Interview CRUD
# ---------------------------------------------------------------------------

def save_interview(
    user_id: str,
    analysis_id: str,
    role: str,
    questions: list[InterviewQuestion],
) -> InterviewResponse:
    """Persist an interview question set linked to an analysis."""
    row = {
        "user_id": user_id,
        "analysis_id": analysis_id,
        "role": role,
        "questions": [q.model_dump() for q in questions],
    }

    try:
        resp = _supabase.table("interview_sets").insert(row).execute()
    except Exception as e:
        logger.error("Supabase interview insert error: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save interview questions.",
        )

    saved = resp.data[0]
    return InterviewResponse(
        id=saved["id"],
        analysis_id=saved["analysis_id"],
        role=saved["role"],
        questions=questions,
        created_at=saved["created_at"],
    )


def get_interview_by_analysis(analysis_id: str, user_id: str) -> InterviewResponse | None:
    """Return the most recent interview set for an analysis, or None."""
    try:
        resp = (
            _supabase.table("interview_sets")
            .select("*")
            .eq("analysis_id", analysis_id)
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
    except Exception as e:
        logger.error("Supabase interview fetch error: %s", str(e))
        return None

    if not resp.data:
        return None

    row = resp.data[0]
    questions = [InterviewQuestion(**q) for q in row["questions"]]
    return InterviewResponse(
        id=row["id"],
        analysis_id=row["analysis_id"],
        role=row["role"],
        questions=questions,
        created_at=row["created_at"],
    )


# ---------------------------------------------------------------------------
# Internal helper
# ---------------------------------------------------------------------------

def _row_to_analysis_response(row: dict, result: AnalysisResult) -> AnalysisResponse:
    return AnalysisResponse(
        id=row["id"],
        job_title=row["job_title"],
        company_name=row.get("company_name"),
        job_description=row.get("job_description", ""),
        created_at=row["created_at"],
        result=result,
    )
