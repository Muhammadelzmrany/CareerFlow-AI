import re
from urllib.parse import quote

from fastapi import HTTPException, status

from app.core.config import settings
from app.schemas.admin_schema import AdminUserCreate, AdminUserRead, AdminUserUpdate, CurrentUser
from app.services.supabase_service import supabase_service


PASSWORD_RULES = (
    ("at least 12 characters", lambda value: len(value) >= 12),
    ("one lowercase letter", lambda value: bool(re.search(r"[a-z]", value))),
    ("one uppercase letter", lambda value: bool(re.search(r"[A-Z]", value))),
    ("one number", lambda value: bool(re.search(r"\d", value))),
    ("one symbol", lambda value: bool(re.search(r"[^A-Za-z0-9]", value))),
)


def password_issues(password: str) -> list[str]:
    return [label for label, check in PASSWORD_RULES if not check(password)]


async def require_admin(user: CurrentUser) -> CurrentUser:
    if user.is_demo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access requires a real Supabase Auth session.",
        )

    if not supabase_service.is_configured():
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Supabase is not configured.")

    await maybe_bootstrap_initial_admin(user)

    if not await is_admin(user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")

    return user


async def maybe_bootstrap_initial_admin(user: CurrentUser) -> None:
    initial_email = settings.initial_admin_email.strip().lower()
    if not initial_email or user.email.strip().lower() != initial_email:
        return

    rows = await supabase_service.select("admin_users", f"select=*&user_id=eq.{quote(user.id)}&limit=1")
    if rows:
        return

    await supabase_service.upsert(
        "admin_users",
        {"user_id": user.id, "role": "owner", "is_active": True, "created_by": user.id},
        on_conflict="user_id",
    )


async def is_admin(user_id: str) -> bool:
    rows = await supabase_service.select("admin_users", f"select=*&user_id=eq.{quote(user_id)}&is_active=eq.true&limit=1")
    return bool(rows)


async def list_admin_users(_actor: CurrentUser) -> list[AdminUserRead]:
    rows = await supabase_service.select(
        "admin_users",
        "select=user_id,role,is_active,created_at,users(email,full_name)&order=created_at.desc",
    )
    return [_admin_row_to_read(row) for row in rows]


async def create_admin_user(actor: CurrentUser, payload: AdminUserCreate) -> AdminUserRead:
    issues = password_issues(payload.password)
    if issues:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Password must include {', '.join(issues)}.",
        )

    auth_user = await supabase_service.create_auth_user(
        email=payload.email,
        password=payload.password,
        full_name=payload.full_name,
    )
    user_id = str(auth_user["id"])
    await supabase_service.upsert(
        "admin_users",
        {"user_id": user_id, "role": payload.role, "is_active": True, "created_by": actor.id},
        on_conflict="user_id",
    )
    await log_security_event(actor.id, "admin_created", user_id, {"role": payload.role})

    rows = await supabase_service.select(
        "admin_users",
        f"select=user_id,role,is_active,created_at,users(email,full_name)&user_id=eq.{quote(user_id)}&limit=1",
    )
    return _admin_row_to_read(rows[0]) if rows else AdminUserRead(
        user_id=user_id,
        email=payload.email,
        full_name=payload.full_name,
        role=payload.role,
        is_active=True,
    )


async def update_admin_user(actor: CurrentUser, user_id: str, payload: AdminUserUpdate) -> AdminUserRead:
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        rows = await supabase_service.select(
            "admin_users",
            f"select=user_id,role,is_active,created_at,users(email,full_name)&user_id=eq.{quote(user_id)}&limit=1",
        )
        if not rows:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin user not found.")
        return _admin_row_to_read(rows[0])

    await supabase_service.update("admin_users", f"user_id=eq.{quote(user_id)}", updates)
    await log_security_event(actor.id, "admin_updated", user_id, updates)

    rows = await supabase_service.select(
        "admin_users",
        f"select=user_id,role,is_active,created_at,users(email,full_name)&user_id=eq.{quote(user_id)}&limit=1",
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin user not found.")
    return _admin_row_to_read(rows[0])


async def log_security_event(actor_user_id: str, event_type: str, target_user_id: str, metadata: dict) -> None:
    try:
        await supabase_service.insert(
            "security_audit_events",
            {
                "actor_user_id": actor_user_id,
                "event_type": event_type,
                "target_user_id": target_user_id,
                "metadata": metadata,
            },
        )
    except Exception:
        return


def _admin_row_to_read(row: dict) -> AdminUserRead:
    user = row.get("users") or {}
    return AdminUserRead(
        user_id=str(row["user_id"]),
        email=str(user.get("email") or ""),
        full_name=str(user.get("full_name") or ""),
        role=str(row["role"]),
        is_active=bool(row["is_active"]),
        created_at=str(row.get("created_at") or ""),
    )
