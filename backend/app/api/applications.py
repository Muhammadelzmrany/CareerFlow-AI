from fastapi import APIRouter, Depends

from app.core.security import get_current_user_id
from app.schemas.application_schema import ApplicationCreate, ApplicationRead, ApplicationUpdate
from app.services.application_service import create_application, list_applications, update_application

router = APIRouter()


@router.post("", response_model=ApplicationRead)
async def save_application(payload: ApplicationCreate, user_id: str = Depends(get_current_user_id)) -> ApplicationRead:
    return await create_application(user_id=user_id, payload=payload)


@router.get("", response_model=list[ApplicationRead])
async def get_applications(user_id: str = Depends(get_current_user_id)) -> list[ApplicationRead]:
    return await list_applications(user_id=user_id)


@router.patch("/{application_id}", response_model=ApplicationRead)
async def patch_application(
    application_id: str,
    payload: ApplicationUpdate,
    user_id: str = Depends(get_current_user_id),
) -> ApplicationRead:
    return await update_application(user_id=user_id, application_id=application_id, payload=payload)


@router.delete("/{application_id}")
async def delete_application(application_id: str, user_id: str = Depends(get_current_user_id)) -> dict[str, str]:
    return {"status": "deleted", "id": application_id, "user_id": user_id}
