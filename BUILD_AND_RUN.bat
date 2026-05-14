@echo off
echo ========================================
echo   CIVA Platform - Build and Run
echo ========================================
echo.

REM Check Docker
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Check environment file
if not exist .env.docker (
    echo Creating .env.docker from backend/.env...
    (
        echo # Docker Environment Variables
        echo.
        type backend\.env
    ) > .env.docker
    echo [OK] Environment file created
    echo.
)

echo ========================================
echo   Building and Starting Services
echo ========================================
echo.
echo This will take 10-15 minutes on first run...
echo Please be patient while Docker downloads and builds images.
echo.

REM Build and start in one command
docker-compose --env-file .env.docker up --build -d

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build or start failed!
    echo.
    echo Troubleshooting:
    echo 1. Check your internet connection
    echo 2. Ensure ports 80 and 8000 are free
    echo 3. Try: docker-compose down
    echo 4. Then run this script again
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Success! Services are starting...
echo ========================================
echo.

echo Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo.
echo Checking service status...
docker-compose ps

echo.
echo ========================================
echo   CIVA Platform is Ready!
echo ========================================
echo.
echo Frontend: http://localhost
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo View logs: docker-compose logs -f
echo Stop:      docker-compose down
echo.

pause
