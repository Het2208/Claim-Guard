import os
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Setup path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True


def test_model_status():
    response = client.get("/api/v1/model/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "active"
    assert data["decision_threshold"] == 0.18
    assert data["features_count"] == 28


def test_successful_prediction():
    payload = {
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
    response = client.post("/api/v1/predictions", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert "claim_reference_id" in data
    assert "is_fraud" in data
    assert "fraud_probability" in data
    assert "legitimate_probability" in data
    assert data["classification_threshold"] == 0.18
    assert len(data["feature_impacts"]) > 0


def test_invalid_input_validation():
    # Negative income, age > 100
    invalid_payload = {
        "age_of_driver": 150.0,
        "gender": "UNKNOWN",
        "marital_status": "1",
        "safety_rating": 70.0,
        "annual_income": -500.0,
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
    response = client.post("/api/v1/predictions", json=invalid_payload)
    assert response.status_code == 422


def test_dashboard_apis():
    summary_res = client.get("/api/v1/dashboard/summary")
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert "total_claims" in summary
    assert "fraud_claims" in summary

    trends_res = client.get("/api/v1/dashboard/trends")
    assert trends_res.status_code == 200
    trends = trends_res.json()
    assert "trends" in trends
    assert "distribution" in trends
