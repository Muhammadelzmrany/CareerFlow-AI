from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.match_schema import JobMatch
from app.services.job_matching_service import match_job

router = APIRouter()


@router.post("/{job_id}/match", response_model=JobMatch)
async def create_job_match(job_id: str, user_id: str = Depends(get_current_user_id)) -> JobMatch:
    return await match_job(user_id=user_id, job_id=job_id)


@router.get("/{job_id}/match", response_model=JobMatch)
async def get_job_match(job_id: str, user_id: str = Depends(get_current_user_id)) -> JobMatch:
    return await match_job(user_id=user_id, job_id=job_id)


@router.get("/matches/me", response_model=list[JobMatch])
async def get_my_matches(user_id: str = Depends(get_current_user_id)) -> list[JobMatch]:
    return [await match_job(user_id=user_id, job_id="job_demo")]
