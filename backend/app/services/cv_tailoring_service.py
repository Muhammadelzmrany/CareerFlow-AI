from app.schemas.cv_schema import TailoredCV


async def tailor_cv(user_id: str, job_id: str) -> TailoredCV:
    return TailoredCV(
        id="tailored_cv_demo",
        user_id=user_id,
        job_id=job_id,
        html_content="<html><body><h1>Tailored CV</h1></body></html>",
        pdf_url="",
        template_name="ats-basic",
    )
