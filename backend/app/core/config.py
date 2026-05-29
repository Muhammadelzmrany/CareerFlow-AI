from functools import cached_property

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    app_name: str = "CareerFlow AI"
    app_env: str = "development"
    backend_cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    backend_cors_origin_regex: str = r"chrome-extension://.*"
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_cv_bucket: str = "cvs"
    supabase_tailored_cv_bucket: str = "tailored-cvs"
    initial_admin_email: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-1.5-flash"
    gemini_embedding_model: str = "text-embedding-004"

    @cached_property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",") if origin.strip()]


settings = Settings()
