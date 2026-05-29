import httpx

from app.core.config import settings
from app.schemas.integration_schema import IntegrationCheck, IntegrationStatus


async def get_integration_status() -> IntegrationStatus:
    checks = [
        await check_supabase(),
        await check_gemini(),
        check_security(),
        check_notifications(),
    ]
    return IntegrationStatus(environment=settings.app_env, checks=checks)


async def check_supabase() -> IntegrationCheck:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        return IntegrationCheck(
            name="supabase",
            label="Supabase",
            status="missing",
            configured=False,
            message="Missing environment variables",
            detail="Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.",
        )

    base_url = settings.supabase_url.rstrip("/")
    headers = {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
    }

    try:
        async with httpx.AsyncClient(timeout=6) as client:
            rest_response = await client.get(f"{base_url}/rest/v1/", headers=headers)
            storage_response = await client.get(f"{base_url}/storage/v1/bucket", headers=headers)

        if rest_response.status_code < 400 and storage_response.status_code < 400:
            return IntegrationCheck(
                name="supabase",
                label="Supabase",
                status="connected",
                configured=True,
                message="Connected",
                detail="REST and Storage APIs responded successfully.",
            )

        return IntegrationCheck(
            name="supabase",
            label="Supabase",
            status="error",
            configured=True,
            message="Connection failed",
            detail=f"REST {rest_response.status_code}, Storage {storage_response.status_code}.",
        )
    except httpx.HTTPError as exc:
        return IntegrationCheck(
            name="supabase",
            label="Supabase",
            status="error",
            configured=True,
            message="Connection failed",
            detail=str(exc),
        )


async def check_gemini() -> IntegrationCheck:
    if not settings.gemini_api_key:
        return IntegrationCheck(
            name="gemini",
            label="Gemini",
            status="missing",
            configured=False,
            message="Missing API key",
            detail="Set GEMINI_API_KEY in backend/.env.",
        )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": "Return exactly: ok"}]}],
        "generationConfig": {"temperature": 0, "maxOutputTokens": 8},
    }

    last_error = ""
    for attempt in range(2):
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(20.0, connect=10.0)) as client:
                response = await client.post(url, headers={"x-goog-api-key": settings.gemini_api_key}, json=payload)

            if response.status_code < 400:
                return IntegrationCheck(
                    name="gemini",
                    label="Gemini",
                    status="connected",
                    configured=True,
                    message="Connected",
                    detail=f"Model {settings.gemini_model} responded.",
                )

            return IntegrationCheck(
                name="gemini",
                label="Gemini",
                status="error",
                configured=True,
                message="Connection failed",
                detail=f"Gemini API returned {response.status_code}: {response.text[:180]}",
            )
        except httpx.HTTPError as exc:
            last_error = f"{exc.__class__.__name__}: {exc}"
            if attempt == 0:
                continue

    return IntegrationCheck(
        name="gemini",
        label="Gemini",
        status="error",
        configured=True,
        message="Connection failed",
        detail=last_error or "Gemini request failed without details.",
    )


def check_security() -> IntegrationCheck:
    return IntegrationCheck(
        name="security",
        label="Security",
        status="ready",
        configured=True,
        message="Backend-only secrets",
        detail="AI, service-role, storage, and parsing calls stay behind FastAPI.",
    )


def check_notifications() -> IntegrationCheck:
    return IntegrationCheck(
        name="notifications",
        label="Notifications",
        status="deferred",
        configured=False,
        message="Post-MVP",
        detail="Email and WhatsApp reporting stay outside the first beta.",
    )
