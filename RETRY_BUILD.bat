@echo off
echo ========================================
echo CIVA Docker Build - Retry Script
echo ========================================
echo.
echo This script will retry building the backend Docker image.
echo The build may take 15-30 minutes depending on your network speed.
echo.
echo Large packages to download:
echo - PyTorch: 530 MB
echo - Transformers: 10 MB
echo - CUDA libraries: ~1.5 GB
echo.
pause

echo.
echo [1/3] Stopping any running containers...
docker-compose --env-file .env.docker down

echo.
echo [2/3] Building backend image (this may take a while)...
echo Please be patient - downloading large ML packages...
docker-compose --env-file .env.docker build backend

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ========================================
    echo BUILD FAILED!
    echo ========================================
    echo.
    echo Possible reasons:
    echo 1. Network timeout - Try again with better internet
    echo 2. Insufficient disk space - Need at least 10GB free
    echo 3. Docker daemon not running - Start Docker Desktop
    echo.
    echo To retry: Run this script again
    echo.
    pause
    exit /b 1
)

echo.
echo [3/3] Building frontend image...
docker-compose --env-file .env.docker build frontend

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Frontend build failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo BUILD SUCCESSFUL!
echo ========================================
echo.
echo Docker images created:
docker images | findstr civa

echo.
echo Next steps:
echo 1. Start containers: docker-compose --env-file .env.docker up -d
echo 2. Check status: docker-compose --env-file .env.docker ps
echo 3. View logs: docker-compose --env-file .env.docker logs
echo 4. Access frontend: http://localhost
echo 5. Access backend: http://localhost:8000
echo.
pause
