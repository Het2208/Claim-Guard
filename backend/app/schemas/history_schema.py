from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.prediction_schema import PredictionResponse


class HistoryFilterParams(BaseModel):
    page: int = 1
    page_size: int = 10
    search: Optional[str] = None
    is_fraud: Optional[bool] = None
    risk_level: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class PaginatedPredictionResponse(BaseModel):
    items: List[PredictionResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class DashboardSummary(BaseModel):
    total_claims: int
    fraud_claims: int
    legitimate_claims: int
    fraud_rate: float
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int


class TrendDataPoint(BaseModel):
    date: str
    total: int
    fraud: int
    legitimate: int


class CategoryDistribution(BaseModel):
    name: str
    value: int
    percentage: float


class DashboardTrends(BaseModel):
    trends: List[TrendDataPoint]
    distribution: List[CategoryDistribution]
