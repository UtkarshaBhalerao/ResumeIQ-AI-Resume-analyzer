from datetime import datetime, timezone
from fastapi import APIRouter

from app.services.database_service import db_service

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    """Verify FastAPI server health and optional MongoDB connection status."""
    return {
        "status": "ok",
        "service": "ResumeIQ API",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "mongodb": db_service.status(),
    }
