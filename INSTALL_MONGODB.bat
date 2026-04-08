@echo off
echo ========================================
echo MongoDB Migration - Installation
echo ========================================
echo.

cd backend
call venv\Scripts\activate

echo Installing MongoDB packages...
pip install pymongo motor bcrypt pyjwt

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Setup MongoDB (local or Atlas)
echo 2. Add MONGODB_URL to backend/.env
echo 3. Run: python migrate_to_mongodb.py
echo 4. Update main.py to use mongodb_auth router
echo.
echo See MONGODB_SETUP.md for full guide
echo.
pause
