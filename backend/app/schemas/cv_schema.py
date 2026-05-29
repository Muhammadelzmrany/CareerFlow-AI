from pydantic import BaseModel, Field


class UploadedCV(BaseModel):
    id: str
    user_id: str
    file_name: str
    file_url: str
    file_type: str
    raw_text: str


class PersonalInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""


class MasterProfile(BaseModel):
    personal_info: PersonalInfo = Field(default_factory=PersonalInfo)
    education: list[dict] = Field(default_factory=list)
    experience: list[dict] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    certifications: list[dict] = Field(default_factory=list)
    projects: list[dict] = Field(default_factory=list)
    target_roles: list[str] = Field(default_factory=list)


class CVParseResult(BaseModel):
    user_id: str
    uploaded_cv_id: str
    profile: MasterProfile


class CVScore(BaseModel):
    user_id: str
    uploaded_cv_id: str
    overall_score: int
    ats_score: int
    grammar_score: int
    design_score: int
    skills_score: int
    experience_score: int
    missing_sections: list[str] = Field(default_factory=list)
    improvement_suggestions: list[str] = Field(default_factory=list)


class TailoredCV(BaseModel):
    id: str
    user_id: str
    job_id: str
    html_content: str
    pdf_url: str
    template_name: str = "ats-basic"
