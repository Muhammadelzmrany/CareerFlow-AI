from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.admin_schema import AdminUserCreate, AdminUserRead, AdminUserUpdate, CurrentUser
from app.services.admin_service import create_admin_user, list_admin_users, require_admin, update_admin_user

router = APIRouter()


async def get_admin_user(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    return await require_admin(user)


@router.get("/users", response_model=list[AdminUserRead])
async def get_admin_users(admin: CurrentUser = Depends(get_admin_user)) -> list[AdminUserRead]:
    return await list_admin_users(admin)


@router.post("/users", response_model=AdminUserRead)
async def post_admin_user(payload: AdminUserCreate, admin: CurrentUser = Depends(get_admin_user)) -> AdminUserRead:
    return await create_admin_user(admin, payload)


@router.patch("/users/{user_id}", response_model=AdminUserRead)
async def patch_admin_user(
    user_id: str,
    payload: AdminUserUpdate,
    admin: CurrentUser = Depends(get_admin_user),
) -> AdminUserRead:
    return await update_admin_user(admin, user_id, payload)
