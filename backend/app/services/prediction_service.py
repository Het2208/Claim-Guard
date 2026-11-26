import uuid
import datetime
import logging
from typing import Dict, Any, Tuple
from sqlalchemy.orm import Session
from app.models.prediction import PredictionRecord
from app.schemas.prediction_schema import ClaimInput, PredictionResponse, FeatureImpact
from app.services.model_service import ModelService

logger = logging.getLogger("claimguard.prediction_service")


class PredictionService:
    def __init__(self, db: Session):
        self.db = db
        self.model_service = ModelService.get_instance()

    def create_prediction(self, claim_input: ClaimInput, include_impacts: bool = True) -> PredictionResponse:
        """Run ML prediction, calculate impacts, save record to database, and return formatted response."""
        input_dict = claim_input.model_dump(by_alias=True)
        
        # Prepare feature vector exactly as fitted model demands
        feature_frame = self.model_service.prepare_input(input_dict)
        
        # ML Inference
        is_fraud, fraud_prob, legit_prob, risk_level = self.model_service.predict(feature_frame)

        # Local explainability / sensitivity impacts
        impacts_list = []
        if include_impacts:
            impacts_list = self.model_service.calculate_local_impacts(input_dict, fraud_prob)

        # Generate unique IDs
        record_id = str(uuid.uuid4())
        timestamp_str = datetime.datetime.utcnow().strftime("%Y%m%d%H%M%S")
        claim_ref_id = f"CLM-{timestamp_str}-{uuid.uuid4().hex[:6].upper()}"

        # Persist to database
        db_record = PredictionRecord(
            id=record_id,
            claim_reference_id=claim_ref_id,
            created_at=datetime.datetime.utcnow(),
            input_data=input_dict,
            is_fraud=is_fraud,
            fraud_probability=round(fraud_prob, 4),
            legitimate_probability=round(legit_prob, 4),
            classification_threshold=self.model_service.threshold,
            risk_level=risk_level,
            feature_impacts=impacts_list,
            model_version="HistGradientBoosting-v1.0"
        )
        self.db.add(db_record)
        self.db.commit()
        self.db.refresh(db_record)

        logger.info(f"Recorded prediction {claim_ref_id}: is_fraud={is_fraud}, fraud_prob={fraud_prob:.4f}")

        return PredictionResponse(
            id=db_record.id,
            claim_reference_id=db_record.claim_reference_id,
            created_at=db_record.created_at,
            is_fraud=db_record.is_fraud,
            fraud_probability=db_record.fraud_probability,
            legitimate_probability=db_record.legitimate_probability,
            classification_threshold=db_record.classification_threshold,
            risk_level=db_record.risk_level,
            feature_impacts=[FeatureImpact(**imp) for imp in (db_record.feature_impacts or [])],
            model_version=db_record.model_version,
            input_data=db_record.input_data
        )

    def get_prediction_by_id(self, record_id: str) -> PredictionRecord | None:
        return self.db.query(PredictionRecord).filter(
            (PredictionRecord.id == record_id) | (PredictionRecord.claim_reference_id == record_id)
        ).first()
