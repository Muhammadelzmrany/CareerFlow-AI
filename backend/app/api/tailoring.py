from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.cv_schema import TailoredCV
from app.services.cv_tailoring_service import tailor_cv

router = APIRouter()


@router.post("/jobs/{job_id}/tailor-cv", response_model=TailoredCV)
async def create_tailored_cv(job_id: str, user_id: str = Depends(get_current_user_id)) -> TailoredCV:
    return await tailor_cv(user_id=user_id, job_id=job_id)


@router.get("/tailored-cvs", response_model=list[TailoredCV])
async def list_tailored_cvs(user_id: str = Depends(get_current_user_id)) -> list[TailoredCV]:
    return [await tailor_cv(user_id=user_id, job_id="job_demo")]


@router.get("/tailored-cvs/{tailored_cv_id}", response_model=TailoredCV)
async def get_tailored_cv(tailored_cv_id: str, user_id: str = Depends(get_current_user_id)) -> TailoredCV:
    tailored = await tailor_cv(user_id=user_id, job_id="job_demo")
    return tailored.model_copy(update={"id": tailored_cv_id})
