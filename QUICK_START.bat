@echo off
echo ========================================
echo   CIVA - Quick Start (No Build)
echo ========================================
echo.

REM Stop the current build
echo Stopping any running builds...
docker-compose down 2>nul

echo.
echo Starting services WITHOUT building...
echo This will use Python/Node base images and run directly.
echo.

REM Start services without building
docker-compose --env-file .env.docker up -d --no-build 2>nul

if %errorlevel% neq 0 (
    echo.
    echo Images not found. Let me try a faster approach...
    echo.
    echo Using docker run instead...
    
    REM Run backend directly
    docker run -d ^
        --name civa-backend ^
        -p 8000:8000 ^
        -v "%cd%\backend:/app" ^
        -w /app ^
        --env-file .env.docker ^
        python:3.11-slim ^
        bash -c "pip install -q fastapi uvicorn langchain-openai python-jose passlib pymongo motor && uvicorn app.main:app --host 0.0.0.0 --port 8000"
    
    echo Backend starting...
    timeout /t 5 /nobreak >nul
    
    REM Run frontend
    docker run -d ^
        --name civa-frontend ^
        -p 80:5173 ^
        -v "%cd%:/app" ^
        -w /app ^
        node:18-alpine ^
        sh -c "npm install && npm run dev -- --host 0.0.0.0"
    
    echo Frontend starting...
)

echo.
echo ========================================
echo   Services Starting...
echo ========================================
echo.
echo Please wait 30 seconds for services to initialize...
timeout /t 30 /nobreak

echo.
echo Frontend: http://localhost
echo Backend:  http://localhost:8000
echo.

pause
