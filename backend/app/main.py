import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.routes import health, resume
from app.services.database_service import db_service

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    db_service.connect()
    yield


app = FastAPI(
    title="ResumeIQ API",
    description="AI Resume Analyzer backend with PyMuPDF, python-docx, Scikit-learn TF-IDF, and optional MongoDB.",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )


app.include_router(health.router, prefix="/api")
app.include_router(resume.router, prefix="/api")


@app.get("/")
def root():
    return {
        "name": "ResumeIQ Backend",
        "docs": "/docs",
        "health": "/api/health",
    }
