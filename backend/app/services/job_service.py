import csv
from io import StringIO
from uuid import uuid4

from app.schemas.job_schema import JobCapture, JobRead
from app.services.supabase_service import supabase_service


def _demo_job(job_id: str = "job_demo") -> JobRead:
    return JobRead(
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


_jobs: dict[str, JobRead] = {"job_demo": _demo_job()}


async def list_jobs() -> list[JobRead]:
    if supabase_service.is_configured():
        try:
            rows = await supabase_service.select("jobs", "select=*&is_active=eq.true&order=created_at.desc")
            return [_row_to_job(row) for row in rows]
        except Exception:
            pass

    return list(_jobs.values())


async def get_job(job_id: str) -> JobRead | None:
    if supabase_service.is_configured() and supabase_service.is_uuid(job_id):
        try:
            rows = await supabase_service.select("jobs", f"select=*&id=eq.{job_id}&limit=1")
            if rows:
                return _row_to_job(rows[0])
        except Exception:
            pass

    return _jobs.get(job_id)


async def capture_job(payload: JobCapture) -> JobRead:
    if supabase_service.is_configured():
        try:
            row = await supabase_service.insert("jobs", _job_payload(payload))
            job = _row_to_job(row)
            _jobs[job.id] = job
            return job
        except Exception:
            pass

    job = JobRead(id=str(uuid4()), **payload.model_dump(exclude={"page_title"}))
    _jobs[job.id] = job
    return job


async def import_jobs_csv(csv_text: str) -> int:
    imported = 0
    reader = csv.DictReader(StringIO(csv_text))

    for row in reader:
        title = (row.get("title") or "").strip()
        company = (row.get("company") or "").strip()
        if not title or not company:
            continue

        payload = JobCapture(
            title=title,
            company=company,
            location=(row.get("location") or "").strip(),
            description=(row.get("description") or "").strip(),
            requirements=(row.get("requirements") or "").strip(),
            skills=_split_skills(row.get("skills") or ""),
            work_type=(row.get("work_type") or "hybrid").strip() or "hybrid",
            experience_level=(row.get("experience_level") or "entry").strip() or "entry",
            salary_min=_parse_int(row.get("salary_min")),
            salary_max=_parse_int(row.get("salary_max")),
            source_name=(row.get("source_name") or "csv").strip() or "csv",
            source_url=(row.get("source_url") or "").strip(),
            job_quality_score=_parse_int(row.get("job_quality_score")) or 80,
        )
        await capture_job(payload)
        imported += 1

    return imported


def _job_payload(payload: JobCapture) -> dict:
    data = payload.model_dump(exclude={"page_title"})
    data["description"] = data.get("description") or ""
    data["requirements"] = data.get("requirements") or ""
    data["location"] = data.get("location") or ""
    data["source_url"] = data.get("source_url") or ""
    return data


def _row_to_job(row: dict) -> JobRead:
    return JobRead(
        id=str(row["id"]),
        title=row["title"],
        company=row["company"],
        location=row.get("location") or "",
        description=row.get("description") or "",
        requirements=row.get("requirements") or "",
        skills=row.get("skills") or [],
        work_type=row.get("work_type") or "hybrid",
        experience_level=row.get("experience_level") or "entry",
        salary_min=row.get("salary_min"),
        salary_max=row.get("salary_max"),
        source_name=row.get("source_name") or "manual",
        source_url=row.get("source_url") or "",
        job_quality_score=row.get("job_quality_score") or 80,
    )


def _split_skills(value: str) -> list[str]:
    separator = ";" if ";" in value else ","
    return [skill.strip() for skill in value.split(separator) if skill.strip()]


def _parse_int(value: str | None) -> int | None:
    if value is None or str(value).strip() == "":
        return None
    try:
        return int(str(value).strip())
    except ValueError:
        return None
