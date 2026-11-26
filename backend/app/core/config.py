import os
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    PROJECT_NAME: str = "ClaimGuard — Vehicle Insurance Fraud Detection"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./claimguard.db")
    
    # CORS
    # Can be configured via environment variable: BACKEND_CORS_ORIGINS="http://localhost:5173,https://your-frontend.vercel.app"
    BACKEND_CORS_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv(
            "BACKEND_CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000,http://localhost:8000,http://127.0.0.1:8000,*"
        ).split(",")
        if origin.strip()
    ]
    
    # Model Artifacts
    MODEL_DIR: str = os.getenv("MODEL_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ml_models"))
    MODEL_FILENAME: str = "vehicle_insurance_fraud_best_model.pkl"
    THRESHOLD_FILENAME: str = "threshold.json"

    class Config:
        case_sensitive = True
        env_file = ".env"


settings = Settings()
