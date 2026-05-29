from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import admin, applications, career_path, cv, gap_analysis, health, jobs, matching, profile, tailoring
from app.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_origin_regex=settings.backend_cors_origin_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(admin.router, prefix="/admin", tags=["admin"])
    app.include_router(profile.router, prefix="/profile", tags=["profile"])
    app.include_router(cv.router, prefix="/cv", tags=["cv"])
    app.include_router(career_path.router, prefix="/career-path", tags=["career-path"])
    app.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
    app.include_router(matching.router, prefix="/jobs", tags=["matching"])
    app.include_router(gap_analysis.router, prefix="/jobs", tags=["gap-analysis"])
    app.include_router(tailoring.router, tags=["tailoring"])
    app.include_router(applications.router, prefix="/applications", tags=["applications"])

    return app


app = create_app()
