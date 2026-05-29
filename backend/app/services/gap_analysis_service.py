from app.schemas.match_schema import GapReport


async def create_gap_report(user_id: str, job_id: str) -> GapReport:
    return GapReport(
        user_id=user_id,
        job_id=job_id,
        missing_skills=["Advanced Excel", "ERP Basics", "VAT Basics"],
        learning_plan=[
            "Day 1-3: Practice Advanced Excel lookups and pivot tables.",
            "Day 4-5: Learn ERP transaction basics.",
            "Day 6-7: Study VAT basics and common accounting cases.",
        ],
        readiness_score=71,
    )
