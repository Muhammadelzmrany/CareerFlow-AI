from fastapi import APIRouter, HTTPException, UploadFile, status

from app.schemas.job_schema import JobCapture, JobRead
from app.services import job_service

router = APIRouter()


@router.post("/import-csv")
async def import_jobs_csv(file: UploadFile) -> dict[str, int | str]:
    contents = await file.read()
    imported = await job_service.import_jobs_csv(contents.decode("utf-8-sig"))
    return {"status": "accepted", "imported": imported, "file_name": file.filename or "jobs.csv"}


@router.get("", response_model=list[JobRead])
async def list_jobs() -> list[JobRead]:
    return await job_service.list_jobs()


@router.post("/capture", response_model=JobRead)
async def capture_job(payload: JobCapture) -> JobRead:
    return await job_service.capture_job(payload)


@router.get("/{job_id}", response_model=JobRead)
async def get_job(job_id: str) -> JobRead:
    job = await job_service.get_job(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job
