from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.match_schema import CareerPathRecommendation
from app.services.career_path_service import recommend_career_paths

router = APIRouter()


@router.post("/recommend", response_model=list[CareerPathRecommendation])
async def create_recommendations(user_id: str = Depends(get_current_user_id)) -> list[CareerPathRecommendation]:
    return await recommend_career_paths(user_id)


@router.get("/me", response_model=list[CareerPathRecommendation])
async def get_recommendations(user_id: str = Depends(get_current_user_id)) -> list[CareerPathRecommendation]:
    return await recommend_career_paths(user_id)
