from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.profile_schema import UserProfileCreate, UserProfileRead, UserProfileUpdate

router = APIRouter()


@router.post("/onboarding", response_model=UserProfileRead)
async def save_onboarding(payload: UserProfileCreate, user_id: str = Depends(get_current_user_id)) -> UserProfileRead:
    return UserProfileRead(id="profile_demo", user_id=user_id, **payload.model_dump())


@router.get("/me", response_model=UserProfileRead)
async def get_my_profile(user_id: str = Depends(get_current_user_id)) -> UserProfileRead:
    return UserProfileRead(
        id="profile_demo",
        user_id=user_id,
        college="",
        graduation_year=None,
        experience_level="entry",
        target_field="",
        preferred_work_type="hybrid",
        preferred_location="",
        expected_salary=None,
        english_level="intermediate",
        skills=[],
    )


@router.patch("/me", response_model=UserProfileRead)
async def update_my_profile(payload: UserProfileUpdate, user_id: str = Depends(get_current_user_id)) -> UserProfileRead:
    current = (await get_my_profile(user_id)).model_dump()
    current.update(payload.model_dump(exclude_unset=True))
    return UserProfileRead(**current)
