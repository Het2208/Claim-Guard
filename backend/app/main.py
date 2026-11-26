from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.database.connection import engine, Base
from app.models.prediction import PredictionRecord
from app.services.model_service import ModelService
from app.api.routes import prediction, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize Database Tables
    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)

    # Load ML Model Pipeline once
    logger.info("Loading ML Model Pipeline at startup...")
    model_service = ModelService.get_instance()
    try:
        model_service.load_artifacts(
            model_dir=settings.MODEL_DIR,
            model_filename=settings.MODEL_FILENAME,
            threshold_filename=settings.THRESHOLD_FILENAME
        )
        logger.info("ML Model Pipeline ready for predictions.")
    except Exception as e:
        logger.error(f"Failed to load ML artifacts at startup: {e}")

    yield

    # Shutdown
    logger.info("Application shutting down...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Production-grade API for ClaimGuard Vehicle Insurance Fraud Detection",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(prediction.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    """Health check endpoint indicating service and model readiness."""
    ms = ModelService.get_instance()
    return {
        "status": "healthy",
        "service": "ClaimGuard API",
        "model_loaded": ms.is_loaded,
        "database": "connected"
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to ClaimGuard Vehicle Insurance Fraud Detection Platform",
        "docs": "/docs",
        "health": "/api/v1/health"
    }
