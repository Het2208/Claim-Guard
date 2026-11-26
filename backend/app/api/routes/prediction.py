from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.prediction_schema import ClaimInput, PredictionResponse, ModelStatusResponse
from app.schemas.history_schema import PaginatedPredictionResponse
from app.services.prediction_service import PredictionService
from app.services.dashboard_service import DashboardService
from app.services.model_service import ModelService

router = APIRouter(tags=["Predictions"])


@router.get("/model/status", response_model=ModelStatusResponse)
def get_model_status():
    """Retrieve ML model availability and inspection schema."""
    ms = ModelService.get_instance()
    if not ms.is_loaded or ms.pipeline is None:
        raise HTTPException(status_code=503, detail="ML model pipeline is not loaded.")
    
    return ModelStatusResponse(
        status="active",
        model_type=str(type(ms.pipeline.named_steps.get("clf", ms.pipeline)).__name__),
        classes=[int(c) for c in ms.pipeline.classes_],
        decision_threshold=ms.threshold,
        features_count=len(ms.raw_columns),
        raw_columns=ms.raw_columns
    )


@router.post("/predictions", response_model=PredictionResponse, status_code=201)
def analyze_claim(claim_data: ClaimInput, db: Session = Depends(get_db)):
    """Analyze an insurance claim using the trained HistGradientBoosting model pipeline."""
    try:
        service = PredictionService(db)
        return service.create_prediction(claim_data)
    except ValueError as val_err:
        raise HTTPException(status_code=422, detail=str(val_err))
    except RuntimeError as run_err:
        raise HTTPException(status_code=503, detail=str(run_err))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction evaluation failed: {str(exc)}")


@router.get("/predictions", response_model=PaginatedPredictionResponse)
def get_prediction_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    is_fraud: Optional[bool] = None,
    risk_level: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve paginated and filtered historical claim predictions."""
    service = DashboardService(db)
    return service.get_history(page=page, page_size=page_size, search=search, is_fraud=is_fraud, risk_level=risk_level)


@router.get("/predictions/{record_id}", response_model=PredictionResponse)
def get_prediction_details(record_id: str, db: Session = Depends(get_db)):
    """Retrieve the full details and sensitivity impact analysis of a single claim prediction."""
    service = PredictionService(db)
    record = service.get_prediction_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Prediction record not found.")
    
    return PredictionResponse(
        id=record.id,
        claim_reference_id=record.claim_reference_id,
        created_at=record.created_at,
        is_fraud=record.is_fraud,
        fraud_probability=record.fraud_probability,
        legitimate_probability=record.legitimate_probability,
        classification_threshold=record.classification_threshold,
        risk_level=record.risk_level,
        feature_impacts=record.feature_impacts or [],
        model_version=record.model_version,
        input_data=record.input_data
    )
