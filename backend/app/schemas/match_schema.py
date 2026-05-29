from pydantic import BaseModel, Field


class CareerPathRecommendation(BaseModel):
    title: str
    fit_score: int
    reason: str
    first_role: str
    required_skills: list[str] = Field(default_factory=list)


class JobMatch(BaseModel):
    user_id: str
    job_id: str
    match_score: int
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    match_reasons: list[str] = Field(default_factory=list)
    risk_notes: list[str] = Field(default_factory=list)


class GapReport(BaseModel):
    user_id: str
    job_id: str
    missing_skills: list[str] = Field(default_factory=list)
    learning_plan: list[str] = Field(default_factory=list)
    readiness_score: int
