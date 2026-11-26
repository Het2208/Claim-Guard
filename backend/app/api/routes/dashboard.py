from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.history_schema import DashboardSummary, DashboardTrends
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db)):
    """Retrieve top-level KPI metrics computed from real database records."""
    service = DashboardService(db)
    return service.get_summary()


@router.get("/trends", response_model=DashboardTrends)
def get_dashboard_trends(days: int = Query(14, ge=1, le=90), db: Session = Depends(get_db)):
    """Retrieve chronological trends and outcome distribution from real records."""
    service = DashboardService(db)
    return service.get_trends(days=days)
