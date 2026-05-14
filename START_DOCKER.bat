@echo off
echo ========================================
echo   CIVA Platform - Docker Startup
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Check if .env.docker exists
if not exist .env.docker (
    echo [WARNING] .env.docker not found!
    echo Creating from example...
    copy .env.docker.example .env.docker
    echo.
    echo [ACTION REQUIRED] Please edit .env.docker with your configuration
    echo Then run this script again.
    pause
    exit /b 1
)

echo [OK] Environment file found
echo.

REM Ask user which mode to run
echo Select mode:
echo 1. Production (optimized, no hot reload)
echo 2. Development (hot reload enabled)
echo.
set /p mode="Enter choice (1 or 2): "

if "%mode%"=="1" (
    echo.
    echo Starting in PRODUCTION mode...
    echo.
    docker-compose --env-file .env.docker up -d
    
    echo.
    echo ========================================
    echo   CIVA Platform Started!
    echo ========================================
    echo.
    echo Frontend: http://localhost
    echo Backend:  http://localhost:8000
    echo API Docs: http://localhost:8000/docs
    echo.
    echo View logs: docker-compose logs -f
    echo Stop:      docker-compose down
    echo.
) else if "%mode%"=="2" (
    echo.
    echo Starting in DEVELOPMENT mode...
    echo.
    docker-compose -f docker-compose.dev.yml --env-file .env.docker up
) else (
    echo Invalid choice!
    pause
    exit /b 1
)

pause
