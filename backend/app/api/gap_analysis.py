from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.match_schema import GapReport
from app.services.gap_analysis_service import create_gap_report

router = APIRouter()


@router.post("/{job_id}/gap-analysis", response_model=GapReport)
async def run_gap_analysis(job_id: str, user_id: str = Depends(get_current_user_id)) -> GapReport:
    return await create_gap_report(user_id=user_id, job_id=job_id)


@router.get("/{job_id}/gap-analysis", response_model=GapReport)
async def get_gap_analysis(job_id: str, user_id: str = Depends(get_current_user_id)) -> GapReport:
    return await create_gap_report(user_id=user_id, job_id=job_id)
