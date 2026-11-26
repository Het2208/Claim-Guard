from typing import Dict, Any, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.prediction import PredictionRecord
from app.schemas.history_schema import (
    DashboardSummary, DashboardTrends, TrendDataPoint, CategoryDistribution,
    PaginatedPredictionResponse
)
from app.schemas.prediction_schema import PredictionResponse, FeatureImpact


class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    def get_summary(self) -> DashboardSummary:
        total = self.db.query(func.count(PredictionRecord.id)).scalar() or 0
        fraud = self.db.query(func.count(PredictionRecord.id)).filter(PredictionRecord.is_fraud == True).scalar() or 0
        legit = total - fraud
        fraud_rate = (fraud / total * 100) if total > 0 else 0.0

        high_risk = self.db.query(func.count(PredictionRecord.id)).filter(PredictionRecord.risk_level == "High").scalar() or 0
        med_risk = self.db.query(func.count(PredictionRecord.id)).filter(PredictionRecord.risk_level == "Medium").scalar() or 0
        low_risk = self.db.query(func.count(PredictionRecord.id)).filter(PredictionRecord.risk_level == "Low").scalar() or 0

        return DashboardSummary(
            total_claims=total,
            fraud_claims=fraud,
            legitimate_claims=legit,
            fraud_rate=round(fraud_rate, 2),
            high_risk_count=high_risk,
            medium_risk_count=med_risk,
            low_risk_count=low_risk
        )

    def get_trends(self, days: int = 14) -> DashboardTrends:
        since_date = datetime.utcnow() - timedelta(days=days)
        records = self.db.query(PredictionRecord).filter(
            PredictionRecord.created_at >= since_date
        ).order_by(PredictionRecord.created_at.asc()).all()

        # Group by day
        day_stats = {}
        for d in range(days + 1):
            day_str = (datetime.utcnow() - timedelta(days=days - d)).strftime("%Y-%m-%d")
            day_stats[day_str] = {"total": 0, "fraud": 0, "legitimate": 0}

        for r in records:
            day_str = r.created_at.strftime("%Y-%m-%d")
            if day_str in day_stats:
                day_stats[day_str]["total"] += 1
                if r.is_fraud:
                    day_stats[day_str]["fraud"] += 1
                else:
                    day_stats[day_str]["legitimate"] += 1

        trends_list = [
            TrendDataPoint(
                date=k,
                total=v["total"],
                fraud=v["fraud"],
                legitimate=v["legitimate"]
            )
            for k, v in day_stats.items()
        ]

        total_claims = self.db.query(func.count(PredictionRecord.id)).scalar() or 0
        fraud_count = self.db.query(func.count(PredictionRecord.id)).filter(PredictionRecord.is_fraud == True).scalar() or 0
        legit_count = total_claims - fraud_count

        distribution = [
            CategoryDistribution(
                name="Fraudulent",
                value=fraud_count,
                percentage=round((fraud_count / total_claims * 100), 1) if total_claims > 0 else 0.0
            ),
            CategoryDistribution(
                name="Legitimate",
                value=legit_count,
                percentage=round((legit_count / total_claims * 100), 1) if total_claims > 0 else 0.0
            )
        ]

        return DashboardTrends(
            trends=trends_list,
            distribution=distribution
        )

    def get_history(
        self,
        page: int = 1,
        page_size: int = 10,
        search: str = None,
        is_fraud: bool = None,
        risk_level: str = None
    ) -> PaginatedPredictionResponse:
        query = self.db.query(PredictionRecord)

        if search:
            search_clean = f"%{search.strip()}%"
            query = query.filter(
                (PredictionRecord.claim_reference_id.ilike(search_clean)) |
                (PredictionRecord.id.ilike(search_clean))
            )

        if is_fraud is not None:
            query = query.filter(PredictionRecord.is_fraud == is_fraud)

        if risk_level:
            query = query.filter(PredictionRecord.risk_level.ilike(risk_level))

        total = query.count()
        total_pages = max(1, (total + page_size - 1) // page_size)

        records = query.order_by(PredictionRecord.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

        items = [
            PredictionResponse(
                id=r.id,
                claim_reference_id=r.claim_reference_id,
                created_at=r.created_at,
                is_fraud=r.is_fraud,
                fraud_probability=r.fraud_probability,
                legitimate_probability=r.legitimate_probability,
                classification_threshold=r.classification_threshold,
                risk_level=r.risk_level,
                feature_impacts=[FeatureImpact(**imp) for imp in (r.feature_impacts or [])],
                model_version=r.model_version,
                input_data=r.input_data
            )
            for r in records
        ]

        return PaginatedPredictionResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
