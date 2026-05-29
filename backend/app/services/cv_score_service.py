from app.schemas.cv_schema import CVScore


async def score_cv(user_id: str, uploaded_cv_id: str) -> CVScore:
    return CVScore(
        user_id=user_id,
        uploaded_cv_id=uploaded_cv_id,
        overall_score=68,
        ats_score=72,
        grammar_score=70,
        design_score=65,
        skills_score=66,
        experience_score=67,
        missing_sections=["Professional Summary", "LinkedIn URL"],
        improvement_suggestions=["Add measurable achievements under each experience."],
    )
