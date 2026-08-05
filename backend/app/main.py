from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.logging_config import setup_logging
from app.exceptions import register_exception_handlers
from app.routers import analyze, interview, history

settings = get_settings()
setup_logging(settings.environment)

app = FastAPI(
    title="ResumeIQ API",
    description="AI-powered resume analysis backend",
    version="1.0.0",
    docs_url="/docs" if settings.environment == "development" else None,
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

app.include_router(analyze.router, prefix="/api/v1", tags=["analyze"])
app.include_router(interview.router, prefix="/api/v1", tags=["interview"])
app.include_router(history.router, prefix="/api/v1", tags=["history"])


@app.get("/health", tags=["health"])
async def health_check():
    return {"status": "ok", "environment": settings.environment}
