from typing import Any
from uuid import UUID

import httpx

from app.core.config import settings


class SupabaseService:
    def is_configured(self) -> bool:
        return bool(settings.supabase_url and settings.supabase_service_role_key)

    def is_uuid(self, value: str) -> bool:
        try:
            UUID(value)
            return True
        except ValueError:
            return False

    async def get_authenticated_user(self, access_token: str) -> dict[str, Any] | None:
        if not self.is_configured():
            return None

        url = f"{settings.supabase_url.rstrip('/')}/auth/v1/user"
        headers = {
            "apikey": settings.supabase_service_role_key,
            "Authorization": f"Bearer {access_token}",
        }

        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, headers=headers)

        if response.status_code >= 400:
            return None
        data = response.json()
        user_id = data.get("id")
        if not user_id:
            return None
        return data

    async def get_authenticated_user_id(self, access_token: str) -> str | None:
        user = await self.get_authenticated_user(access_token)
        return str(user["id"]) if user else None

    async def select(self, table: str, query: str = "select=*") -> list[dict[str, Any]]:
        response = await self._request("GET", f"/rest/v1/{table}?{query}")
        data = response.json()
        return data if isinstance(data, list) else []

    async def insert(self, table: str, payload: dict[str, Any]) -> dict[str, Any]:
        response = await self._request(
            "POST",
            f"/rest/v1/{table}",
            json=payload,
            headers={"Prefer": "return=representation"},
        )
        data = response.json()
        if isinstance(data, list) and data:
            return data[0]
        if isinstance(data, dict):
            return data
        return {}

    async def upsert(self, table: str, payload: dict[str, Any], on_conflict: str) -> dict[str, Any]:
        response = await self._request(
            "POST",
            f"/rest/v1/{table}?on_conflict={on_conflict}",
            json=payload,
            headers={"Prefer": "resolution=merge-duplicates,return=representation"},
        )
        data = response.json()
        if isinstance(data, list) and data:
            return data[0]
        if isinstance(data, dict):
            return data
        return {}

    async def update(self, table: str, query: str, payload: dict[str, Any]) -> dict[str, Any]:
        response = await self._request(
            "PATCH",
            f"/rest/v1/{table}?{query}",
            json=payload,
            headers={"Prefer": "return=representation"},
        )
        data = response.json()
        if isinstance(data, list) and data:
            return data[0]
        if isinstance(data, dict):
            return data
        return {}

    async def create_auth_user(self, email: str, password: str, full_name: str) -> dict[str, Any]:
        response = await self._request(
            "POST",
            "/auth/v1/admin/users",
            json={
                "email": email,
                "password": password,
                "email_confirm": True,
                "user_metadata": {"full_name": full_name},
            },
        )
        data = response.json()
        if not isinstance(data, dict):
            raise RuntimeError("Supabase Auth returned an invalid user response.")
        return data

    async def _request(
        self,
        method: str,
        path: str,
        json: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> httpx.Response:
        if not self.is_configured():
            raise RuntimeError("Supabase is not configured.")

        url = f"{settings.supabase_url.rstrip('/')}{path}"
        request_headers = {
            "apikey": settings.supabase_service_role_key,
            "Authorization": f"Bearer {settings.supabase_service_role_key}",
            "Content-Type": "application/json",
            **(headers or {}),
        }

        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.request(method, url, headers=request_headers, json=json)
            response.raise_for_status()
            return response


supabase_service = SupabaseService()
