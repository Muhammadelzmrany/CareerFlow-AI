from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.core.config import settings
from app.schemas.cv_schema import UploadedCV
from app.services.storage_service import storage_service
from app.services.supabase_service import supabase_service
from app.utils.file_reader import extract_text_from_upload
from app.utils.text_cleaner import normalize_whitespace


_uploaded_cvs: dict[str, UploadedCV] = {}


async def upload_cv_file(user_id: str, file: UploadFile) -> UploadedCV:
    content = await file.read()
    file_name = file.filename or "cv"
    _validate_upload(file_name, content)
    cv_id = str(uuid4())
    content_type = file.content_type or "application/octet-stream"
    try:
        raw_text = normalize_whitespace(extract_text_from_upload(file_name, content, content_type))
    except Exception as exc:
        raise ValueError("Could not read this CV file. Try another PDF/DOCX export.") from exc
    safe_name = _safe_file_name(file_name)
    storage_path = f"{settings.supabase_cv_bucket}/{user_id}/{cv_id}_{safe_name}"
    file_url = f"memory://{storage_path}"

    if settings.supabase_url and settings.supabase_service_role_key:
        file_url = await storage_service.upload_file(storage_path, content, content_type)

    uploaded = UploadedCV(
        id=cv_id,
        user_id=user_id,
        file_name=file_name,
        file_url=file_url,
        file_type=content_type,
        raw_text=raw_text,
    )
    _uploaded_cvs[cv_id] = uploaded

    if supabase_service.is_configured() and supabase_service.is_uuid(user_id):
        try:
            await supabase_service.insert(
                "uploaded_cvs",
                {
                    "id": cv_id,
                    "user_id": user_id,
                    "file_name": file_name,
                    "file_url": file_url,
                    "storage_path": storage_path.split("/", 1)[1],
                    "file_type": _db_file_type(file_name, content_type),
                    "file_size_bytes": len(content),
                    "raw_text": raw_text,
                    "status": "completed",
                },
            )
        except Exception:
            pass

    return uploaded


def get_uploaded_cv(user_id: str, cv_id: str) -> UploadedCV | None:
    uploaded = _uploaded_cvs.get(cv_id)
    if uploaded and uploaded.user_id == user_id:
        return uploaded
    return None


def _safe_file_name(file_name: str) -> str:
    name = Path(file_name).name.replace(" ", "_")
    return "".join(character for character in name if character.isalnum() or character in "._-")


def _db_file_type(file_name: str, content_type: str) -> str:
    suffix = Path(file_name).suffix.lower()
    if suffix == ".docx" or content_type.endswith("wordprocessingml.document"):
        return "docx"
    return "pdf"


def _validate_upload(file_name: str, content: bytes) -> None:
    suffix = Path(file_name).suffix.lower()
    if suffix not in {".pdf", ".docx", ".txt", ".md"}:
        raise ValueError("Only PDF or DOCX files are supported.")
    if not content:
        raise ValueError("The selected CV file is empty.")
    if len(content) > 10 * 1024 * 1024:
        raise ValueError("CV file must be 10 MB or smaller.")
