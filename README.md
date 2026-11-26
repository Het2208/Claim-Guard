# 🛡️ ClaimGuard — Vehicle Insurance Fraud Detection Platform

ClaimGuard is a production-grade, enterprise vehicle insurance fraud detection web application that migrates a legacy Streamlit prototype into a modern decoupled architecture.

- **Backend:** Python + FastAPI + SQLAlchemy + Pydantic (v2)
- **Frontend:** React 19 + JSX + Vite + Tailwind CSS + Recharts + Lucide Icons
- **Database:** PostgreSQL (with SQLite support out-of-the-box for local development)
- **ML Engine:** Preserves the fitted `HistGradientBoostingClassifier` with full imputation, winsorization, Yeo-Johnson transformations, and sensitivity analysis.

---

## 🌟 Key Features

1. **Intelligent Analytics Dashboard**
   - Live KPI cards: Total Claims Analyzed, Fraudulent Claims Detected, Legitimate Claims, Fraud Detection Rate.
   - Interactive Recharts Donut distribution chart and 14-day analysis volume trend line chart.
   - Live database-persisted recent claims table.

2. **Claim Risk Analysis Form**
   - Strict 26-feature validation matching the exact ML pipeline contract without arbitrary fields.
   - Client and server-side validation.
   - Pre-submission confirmation modal.
   - Instant inference displaying fraud probability, legitimate probability, decision threshold (18%), and risk tier (High / Medium / Low).
   - Real-time **Local Sensitivity Analysis** showing how adjusting individual claim factors shifts the fraud risk.

3. **Claims History & Investigation Audit**
   - Paginated historical log backed by the database.
   - Search by Claim ID.
   - Filter by Outcome (Fraudulent vs. Legitimate) and Risk Status (High / Medium / Low).
   - Deep inspection drawer displaying the input data snapshot and what-if sensitivity explanations.

---

## 🚀 Quickstart Guide

### Option 1: Local Development (Without Docker)

#### 1. Backend Setup

```bash
cd backend

# (Optional) create and activate a virtual environment
python -m venv venv
venv\Scripts\activate   # On Windows

# Install backend dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```
- Interactive Swagger API documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check endpoint: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

#### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
- Access the web application at: [http://localhost:5173](http://localhost:5173)

---

### Option 2: Production Deployment with Docker Compose

Run the complete multi-container stack (PostgreSQL, FastAPI backend, and Nginx-powered React frontend) with a single command:

```bash
docker compose up --build
```

- **Frontend (Web App):** [http://localhost:3000](http://localhost:3000)
- **Backend API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **PostgreSQL Port:** `5432`

---

## 📊 ML Model & Schema Integrity

- **Model Pipeline Step Order:** `FraudCleaner` ➔ `ColumnTransformer` (Winsorize, Impute, Yeo-Johnson, OneHotEncoder) ➔ `HistGradientBoostingClassifier`
- **Class Labels:** `0 = Legitimate`, `1 = Fraudulent`
- **Trained Decision Threshold:** `0.18` (18% probability of fraud)
- **Input Features:** Exactly 28 raw features (`claim_number` and `claim_day_of_week` defaulted internally as required by `FraudCleaner`).

All ML artifacts reside in `backend/app/ml_models/`.
