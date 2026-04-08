@echo off
echo ========================================
echo CIVA - Complete Startup Script
echo ========================================
echo.

echo Step 1: Starting MongoDB...
start "MongoDB Server" cmd /k ""C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "C:\data\db""
timeout /t 3 /nobreak >nul

echo Step 2: Running Migration (if needed)...
cd backend
python migrate_to_mongodb.py
echo.

echo Step 3: Starting Backend Server...
start "CIVA Backend" cmd /k "cd /d %~dp0backend && uvicorn app.main:app --reload --port 8000"
timeout /t 3 /nobreak >nul

echo Step 4: Starting Frontend...
start "CIVA Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ========================================
echo All services are starting!
echo ========================================
echo MongoDB: Running in separate window
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Press any key to close this window...
pause >nul
