@echo off
echo ========================================================
echo       ClaimGuard - Starting Backend & Frontend
echo ========================================================

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ...
start "ClaimGuard Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn app.main:app --reload --port 8000"

echo [2/2] Starting React + Vite Frontend on http://localhost:5173 ...
start "ClaimGuard Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================================
echo Both servers are launching in separate terminal windows!
echo - Web Application: http://localhost:5173
echo - API Documentation: http://127.0.0.1:8000/docs
echo ========================================================
pause
