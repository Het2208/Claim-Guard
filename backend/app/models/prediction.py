import datetime
from sqlalchemy import Column, String, Float, Boolean, DateTime, JSON, Text
from app.database.connection import Base


class PredictionRecord(Base):
    __tablename__ = "claim_predictions"

    id = Column(String(64), primary_key=True, index=True)
    claim_reference_id = Column(String(32), unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False, index=True)
    
    # Input data snapshot (structured JSON)
    input_data = Column(JSON, nullable=False)
    
    # Prediction results
    is_fraud = Column(Boolean, nullable=False, index=True)
    fraud_probability = Column(Float, nullable=False)
    legitimate_probability = Column(Float, nullable=False)
    classification_threshold = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)  # "Low", "Medium", "High"
    
    # Local feature impacts / sensitivity analysis
    feature_impacts = Column(JSON, nullable=True)
    
    # Model Metadata
    model_version = Column(String(50), default="HistGradientBoostingClassifier-v1.0")
