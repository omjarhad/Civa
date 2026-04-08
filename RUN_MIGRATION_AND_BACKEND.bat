@echo off
echo ========================================
echo CIVA - Migration and Backend Startup
echo ========================================
echo.

cd backend

echo Step 1: Running Migration Script...
echo This will migrate existing users to MongoDB
echo.
python migrate_to_mongodb.py
echo.

echo Step 2: Starting Backend Server...
echo Backend will run on http://localhost:8000
echo.
uvicorn app.main:app --reload --port 8000

pause 