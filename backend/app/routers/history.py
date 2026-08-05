import logging

from fastapi import APIRouter, Depends, Query, status

from app.middleware.auth_middleware import get_current_user_id
from app.models.response_models import AnalysisListItem, AnalysisResponse
from app.services.supabase_service import (
    delete_analysis,
    get_analysis_by_id,
    get_user_analyses,
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/history", response_model=list[AnalysisListItem])
async def list_history(
    limit: int = Query(default=20, ge=1, le=50),
    user_id: str = Depends(get_current_user_id),
):
    """Return summary cards for the authenticated user's analysis history."""
    return get_user_analyses(user_id, limit=limit)


@router.get("/history/{analysis_id}", response_model=AnalysisResponse)
async def get_history_item(
    analysis_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """Return the full analysis report for a single past analysis."""
    return get_analysis_by_id(analysis_id, user_id)


@router.delete("/history/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_history_item(
    analysis_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """Permanently delete an analysis record."""
    delete_analysis(analysis_id, user_id)
    logger.info("Analysis %s deleted by user %s", analysis_id, user_id)
