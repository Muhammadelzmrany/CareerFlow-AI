from app.schemas.application_schema import ApplicationCreate, ApplicationRead, ApplicationUpdate
from app.schemas.job_schema import JobRead


def demo_jobs(job_id: str = "job_demo") -> list[JobRead]:
    return [
        JobRead(
            id=job_id,
            title="Junior Accountant",
            company="Nile Finance",
            location="Cairo",
            description="Entry-level accounting role focused on reporting and reconciliation.",
            requirements="Excel basics, accounting fundamentals, attention to detail.",
            skills=["Excel", "Accounting", "Communication"],
            work_type="hybrid",
            experience_level="entry",
            salary_min=8000,
            salary_max=12000,
            source_name="manual",
            source_url="",
            job_quality_score=86,
        )
    ]


async def create_application(user_id: str, payload: ApplicationCreate) -> ApplicationRead:
    return ApplicationRead(id="application_demo", user_id=user_id, **payload.model_dump())


async def list_applications(user_id: str) -> list[ApplicationRead]:
    return [
        ApplicationRead(
            id="application_demo",
            user_id=user_id,
            job_id="job_demo",
            tailored_cv_id="tailored_cv_demo",
            status="saved",
            notes="",
        )
    ]


async def update_application(user_id: str, application_id: str, payload: ApplicationUpdate) -> ApplicationRead:
    current = (await list_applications(user_id))[0].model_dump()
    current.update({"id": application_id})
    current.update(payload.model_dump(exclude_unset=True))
    return ApplicationRead(**current)
