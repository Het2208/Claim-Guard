from datetime import datetime
from typing import Optional, List, Dict, Any, Literal
from pydantic import BaseModel, Field


class ClaimInput(BaseModel):
    # Customer / Driver Information
    age_of_driver: float = Field(..., ge=16.0, le=100.0, description="Driver age between 16 and 100")
    gender: Literal["M", "F"] = Field(..., description="Gender (M/F)")
    marital_status: Literal["0", "1"] = Field(..., description="Marital status ('1'=Married, '0'=Not married)")
    safety_rating: float = Field(..., ge=0.0, le=100.0, description="Driver safety rating (0-100)")
    annual_income: float = Field(..., gt=0.0, le=10_000_000.0, description="Annual income (positive)")
    high_education: int = Field(..., ge=0, le=1, description="Higher education completed (1=Yes, 0=No)")
    address_change: int = Field(..., ge=0, le=1, description="Address changed recently (1=Yes, 0=No)")
    property_status: Literal["Own", "Rent"] = Field(..., description="Property ownership status")
    zip_code: float = Field(..., ge=0.0, le=99999.0, description="Postal ZIP code")
    
    # Policy Details
    annual_premium: float = Field(..., ge=0.0, le=1_000_000.0, description="Annual policy premium")
    policy_deductible: float = Field(..., ge=0.0, le=1_000_000.0, alias="policy deductible", description="Policy deductible")
    past_num_of_claims: float = Field(..., ge=0.0, le=100.0, description="Past number of claims filed")
    
    # Vehicle Information
    age_of_vehicle: float = Field(..., ge=0.0, le=100.0, description="Vehicle age in years")
    vehicle_category: Literal["Large", "Medium", "Compact"] = Field(..., description="Vehicle size category")
    vehicle_price: float = Field(..., gt=0.0, le=10_000_000.0, description="Vehicle market value")
    vehicle_color: Literal["silver", "black", "gray", "red", "white", "blue", "other"] = Field(..., description="Vehicle color")
    
    # Incident / Claim Details
    claim_date: str = Field(..., description="Claim incident date (M/D/YYYY or YYYY-MM-DD)")
    accident_site: Literal["Highway", "Local", "Parking Lot"] = Field(..., description="Accident location type")
    liab_prct: float = Field(..., ge=0.0, le=100.0, description="Driver liability percentage (0-100)")
    channel: Literal["Phone", "Online", "Broker"] = Field(..., description="Claim intake channel")
    police_report: int = Field(..., ge=0, le=1, description="Police report filed (1=Yes, 0=No)")
    witness_present: int = Field(..., ge=0, le=1, description="Witness present at scene (1=Yes, 0=No)")
    total_claim: float = Field(..., ge=0.0, le=10_000_000.0, description="Total claim amount requested")
    injury_claim: float = Field(..., ge=0.0, le=10_000_000.0, description="Portion of claim for injuries")
    days_open: float = Field(..., ge=0.0, le=10_000.0, alias="days open", description="Days claim has been open")
    form_defects: float = Field(..., ge=0.0, le=100.0, alias="form defects", description="Number of form defects / discrepancies")

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "age_of_driver": 40.0,
                "gender": "M",
                "marital_status": "1",
                "safety_rating": 70.0,
                "annual_income": 60000.0,
                "high_education": 1,
                "address_change": 0,
                "property_status": "Own",
                "zip_code": 50000.0,
                "annual_premium": 1200.0,
                "policy deductible": 1000.0,
                "past_num_of_claims": 0.0,
                "age_of_vehicle": 5.0,
                "vehicle_category": "Medium",
                "vehicle_price": 25000.0,
                "vehicle_color": "silver",
                "claim_date": "2026-05-12",
                "accident_site": "Highway",
                "liab_prct": 50.0,
                "channel": "Phone",
                "police_report": 1,
                "witness_present": 0,
                "total_claim": 20000.0,
                "injury_claim": 4000.0,
                "days open": 9.0,
                "form defects": 0.0
            }
        }


class FeatureImpact(BaseModel):
    field: str
    what_if_change: str
    fraud_probability: str
    change: str


class PredictionResponse(BaseModel):
    id: str
    claim_reference_id: str
    created_at: datetime
    is_fraud: bool
    fraud_probability: float
    legitimate_probability: float
    classification_threshold: float
    risk_level: str
    feature_impacts: Optional[List[FeatureImpact]] = None
    model_version: str
    input_data: Optional[Dict[str, Any]] = None


class ModelStatusResponse(BaseModel):
    status: str
    model_type: str
    classes: List[int]
    decision_threshold: float
    features_count: int
    raw_columns: List[str]
