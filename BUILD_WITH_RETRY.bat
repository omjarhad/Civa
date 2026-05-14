@echo off
setlocal enabledelayedexpansion

echo ========================================
echo CIVA Docker Build - Smart Retry Script
echo ========================================
echo.
echo This script will retry building with better network handling.
echo.

set MAX_RETRIES=3
set RETRY_COUNT=0

:retry_build
set /a RETRY_COUNT+=1

echo.
echo ========================================
echo Attempt %RETRY_COUNT% of %MAX_RETRIES%
echo ========================================
echo.

if %RETRY_COUNT% GTR 1 (
    echo Waiting 10 seconds before retry...
    timeout /t 10 /nobreak >nul
)

echo Building backend with optimized Dockerfile...
docker-compose --env-file .env.docker build --no-cache backend

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo BUILD SUCCESSFUL!
    echo ========================================
    echo.
    
    echo Building frontend...
    docker-compose --env-file .env.docker build frontend
    
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ========================================
        echo ALL IMAGES BUILT SUCCESSFULLY!
        echo ========================================
        echo.
        docker images | findstr civa
        echo.
        echo Ready to start: docker-compose --env-file .env.docker up -d
        echo.
    )
    goto :end
)

if %RETRY_COUNT% LSS %MAX_RETRIES% (
    echo.
    echo Build failed. Retrying...
    goto :retry_build
)

echo.
echo ========================================
echo BUILD FAILED AFTER %MAX_RETRIES% ATTEMPTS
echo ========================================
echo.
echo The build keeps timing out while downloading large packages.
echo.
echo ALTERNATIVE SOLUTIONS:
echo.
echo 1. Use Fast Build (PyTorch base image):
echo    docker build -f backend/Dockerfile.fast-build -t civa-backend backend
echo.
echo 2. Download packages manually first:
echo    pip download -r backend/requirements.txt -d backend/packages
echo    Then modify Dockerfile to install from local packages
echo.
echo 3. Build on a cloud server with better network:
echo    - AWS EC2
echo    - Azure VM
echo    - Google Cloud Compute
echo.
echo 4. Use existing image:
echo    You already have civa-backend:latest built!
echo    Run: docker images | findstr civa
echo.

:end
pause
