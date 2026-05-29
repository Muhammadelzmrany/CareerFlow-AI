from fastapi import APIRouter, Depends, HTTPException, UploadFile, status

from app.core.security import get_current_user_id
from app.schemas.cv_schema import CVParseResult, CVScore, UploadedCV
from app.services.cv_parser_service import parse_cv_text
from app.services.cv_score_service import score_cv
from app.services.cv_store_service import get_uploaded_cv, upload_cv_file

router = APIRouter()


@router.post("/upload", response_model=UploadedCV)
async def upload_cv(file: UploadFile, user_id: str = Depends(get_current_user_id)) -> UploadedCV:
    try:
        return await upload_cv_file(user_id=user_id, file=file)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("/{cv_id}", response_model=UploadedCV)
async def get_cv(cv_id: str, user_id: str = Depends(get_current_user_id)) -> UploadedCV:
    uploaded = get_uploaded_cv(user_id=user_id, cv_id=cv_id)
    if not uploaded:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="CV not found")
    return uploaded


@router.post("/{cv_id}/parse", response_model=CVParseResult)
async def parse_cv(cv_id: str, user_id: str = Depends(get_current_user_id)) -> CVParseResult:
    uploaded = get_uploaded_cv(user_id=user_id, cv_id=cv_id)
    if not uploaded:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="CV not found")
    try:
        return await parse_cv_text(user_id=user_id, uploaded_cv_id=cv_id, raw_text=uploaded.raw_text)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc


@router.post("/{cv_id}/score", response_model=CVScore)
async def create_cv_score(cv_id: str, user_id: str = Depends(get_current_user_id)) -> CVScore:
    return await score_cv(user_id=user_id, uploaded_cv_id=cv_id)


@router.get("/{cv_id}/score", response_model=CVScore)
async def get_cv_score(cv_id: str, user_id: str = Depends(get_current_user_id)) -> CVScore:
    return await score_cv(user_id=user_id, uploaded_cv_id=cv_id)
