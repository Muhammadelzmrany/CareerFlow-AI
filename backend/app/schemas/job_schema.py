from pydantic import BaseModel, Field


class JobBase(BaseModel):
    title: str
    company: str
    location: str = ""
    description: str = ""
    requirements: str = ""
    skills: list[str] = Field(default_factory=list)
    work_type: str = "hybrid"
    experience_level: str = "entry"
    salary_min: int | None = None
    salary_max: int | None = None
    source_name: str = "manual"
    source_url: str = ""
    job_quality_score: int = 80


class JobCapture(JobBase):
    page_title: str = ""


class JobRead(JobBase):
    id: str
