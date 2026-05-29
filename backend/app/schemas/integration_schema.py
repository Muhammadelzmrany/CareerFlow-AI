from pydantic import BaseModel, Field


class IntegrationCheck(BaseModel):
    name: str
    label: str
    status: str
    configured: bool
    message: str
    detail: str = ""


class IntegrationStatus(BaseModel):
    environment: str
    checks: list[IntegrationCheck] = Field(default_factory=list)
