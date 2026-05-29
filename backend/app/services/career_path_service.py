from app.schemas.match_schema import CareerPathRecommendation


async def recommend_career_paths(user_id: str) -> list[CareerPathRecommendation]:
    return [
        CareerPathRecommendation(
            title="Junior Accountant",
            fit_score=82,
            reason="Strong fit for business graduates with Excel and reporting basics.",
            first_role="Accounting Assistant",
            required_skills=["Excel", "ERP basics", "VAT basics"],
        ),
        CareerPathRecommendation(
            title="Sales Coordinator",
            fit_score=74,
            reason="Good fit for candidates with communication and organization skills.",
            first_role="Sales Operations Assistant",
            required_skills=["CRM", "Reporting", "Email communication"],
        ),
        CareerPathRecommendation(
            title="HR Assistant",
            fit_score=69,
            reason="Useful path when the profile shows communication and admin strengths.",
            first_role="HR Coordinator Intern",
            required_skills=["Recruitment basics", "Excel", "HR operations"],
        ),
    ]
