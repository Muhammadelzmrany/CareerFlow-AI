from pydantic import BaseModel, Field


class UserProfileBase(BaseModel):
    college: str = ""
    graduation_year: int | None = None
    experience_level: str = "entry"
    target_field: str = ""
    preferred_work_type: str = "hybrid"
    preferred_location: str = ""
    expected_salary: int | None = None
    english_level: str = "intermediate"
    skills: list[str] = Field(default_factory=list)


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileUpdate(BaseModel):
    college: str | None = None
    graduation_year: int | None = None
    experience_level: str | None = None
    target_field: str | None = None
    preferred_work_type: str | None = None
    preferred_location: str | None = None
    expected_salary: int | None = None
    english_level: str | None = None
    skills: list[str] | None = None


class UserProfileRead(UserProfileBase):
    id: str
    user_id: str
