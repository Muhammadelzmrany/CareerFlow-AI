from pydantic import BaseModel


class ApplicationCreate(BaseModel):
    job_id: str
    tailored_cv_id: str | None = None
    status: str = "saved"
    notes: str = ""
    applied_at: str | None = None
    last_follow_up_at: str | None = None


class ApplicationUpdate(BaseModel):
    tailored_cv_id: str | None = None
    status: str | None = None
    notes: str | None = None
    applied_at: str | None = None
    last_follow_up_at: str | None = None


class ApplicationRead(ApplicationCreate):
    id: str
    user_id: str
