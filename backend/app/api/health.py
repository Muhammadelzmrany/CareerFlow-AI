from fastapi import APIRouter

from app.schemas.integration_schema import IntegrationStatus
from app.services.integration_service import get_integration_status

router = APIRouter(tags=["health"])


@router.get("/")
async def api_root() -> dict[str, str]:
    return {
        "app": "CareerFlow AI",
        "status": "running",
        "frontend": "http://127.0.0.1:3000",
        "health": "http://127.0.0.1:8001/health",
        "integrations": "http://127.0.0.1:8001/health/integrations",
        "docs": "http://127.0.0.1:8001/docs",
    }


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/health/integrations", response_model=IntegrationStatus)
async def integration_health_check() -> IntegrationStatus:
    return await get_integration_status()
