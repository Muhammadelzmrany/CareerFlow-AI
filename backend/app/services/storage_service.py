import httpx

from app.core.config import settings


class StorageService:
    async def upload_file(self, path: str, content: bytes, content_type: str) -> str:
        if not settings.supabase_url or not settings.supabase_service_role_key:
            raise RuntimeError("Missing Supabase storage environment variables.")

        bucket = _bucket_for_path(path)
        object_path = path.split("/", 1)[1] if "/" in path else path
        base_url = settings.supabase_url.rstrip("/")
        url = f"{base_url}/storage/v1/object/{bucket}/{object_path}"
        headers = {
            "apikey": settings.supabase_service_role_key,
            "Authorization": f"Bearer {settings.supabase_service_role_key}",
            "Content-Type": content_type,
            "x-upsert": "true",
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(url, headers=headers, content=content)
            response.raise_for_status()

        return f"{base_url}/storage/v1/object/{bucket}/{object_path}"


def _bucket_for_path(path: str) -> str:
    if "/" in path:
        return path.split("/", 1)[0]
    return settings.supabase_cv_bucket


storage_service = StorageService()
