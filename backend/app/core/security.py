from fastapi import Header, HTTPException, status

from app.schemas.admin_schema import CurrentUser
from app.services.supabase_service import supabase_service


async def get_current_user(
    authorization: str | None = Header(default=None),
    x_user_id: str | None = Header(default=None),
) -> CurrentUser:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        user = await supabase_service.get_authenticated_user(token)
        if user:
            return CurrentUser(
                id=str(user["id"]),
                email=str(user.get("email") or ""),
                is_demo=False,
            )

    if not x_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authenticated user context",
        )
    return CurrentUser(id=x_user_id, email="", is_demo=True)


async def get_current_user_id(
    authorization: str | None = Header(default=None),
    x_user_id: str | None = Header(default=None),
) -> str:
    user = await get_current_user(authorization=authorization, x_user_id=x_user_id)
    return user.id
