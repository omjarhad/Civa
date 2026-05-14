@echo off
echo ========================================
echo   CIVA Platform - Build Docker Images
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    echo.
    echo Please install Docker Desktop first:
    echo 1. Read INSTALL_DOCKER.md for installation guide
    echo 2. Download from: https://www.docker.com/products/docker-desktop/
    echo 3. Install and start Docker Desktop
    echo 4. Run this script again
    echo.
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
    echo [ACTION REQUIRED] Please edit .env.docker with your configuration:
    echo - OPENAI_API_KEY
    echo - MONGODB_URL
    echo - SECRET_KEY
    echo.
    echo Then run this script again.
    pause
    exit /b 1
)

echo [OK] Environment file found
echo.

echo ========================================
echo   Building Docker Images...
echo ========================================
echo.

echo [1/2] Building Backend Image...
echo.
docker-compose --env-file .env.docker build backend
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Backend build failed!
    pause
    exit /b 1
)

echo.
echo [OK] Backend image built successfully!
echo.

echo [2/2] Building Frontend Image...
echo.
docker-compose --env-file .env.docker build frontend
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Frontend build failed!
    pause
    exit /b 1
)

echo.
echo [OK] Frontend image built successfully!
echo.

echo ========================================
echo   Build Complete!
echo ========================================
echo.

echo Docker images created:
docker images | findstr civa

echo.
echo ========================================
echo   Next Steps:
echo ========================================
echo.
echo 1. Start the application:
echo    START_DOCKER.bat
echo.
echo 2. Or manually:
echo    docker-compose --env-file .env.docker up -d
echo.
echo 3. Access:
echo    Frontend: http://localhost
echo    Backend:  http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.

pause
