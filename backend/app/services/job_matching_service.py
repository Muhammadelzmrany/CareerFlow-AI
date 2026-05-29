from app.schemas.match_schema import JobMatch


async def match_job(user_id: str, job_id: str) -> JobMatch:
    return JobMatch(
        user_id=user_id,
        job_id=job_id,
        match_score=76,
        matched_skills=["Excel", "Communication"],
        missing_skills=["ERP basics"],
        match_reasons=["Your profile matches the entry-level requirement.", "Your Excel skill is relevant."],
        risk_notes=[],
    )
