@echo off
echo ========================================
echo   Push CIVA Images to Docker Hub
echo ========================================
echo.

set /p USERNAME="Enter your Docker Hub username: "

echo.
echo [1/5] Logging into Docker Hub...
docker login

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Login failed. Please check your credentials.
    pause
    exit /b 1
)

echo.
echo [2/5] Tagging frontend image...
docker tag civa-frontend:latest %USERNAME%/civa-frontend:latest

echo.
echo [3/5] Tagging backend image...
docker tag civa-backend:latest %USERNAME%/civa-backend:latest

echo.
echo [4/5] Pushing frontend image (95 MB - takes ~1-2 minutes)...
docker push %USERNAME%/civa-frontend:latest

echo.
echo [5/5] Pushing backend image (3.07 GB - takes ~10-20 minutes)...
docker push %USERNAME%/civa-backend:latest

echo.
echo ========================================
echo   ✅ Images Pushed Successfully!
echo ========================================
echo.
echo Your images are now available at:
echo   Frontend: docker pull %USERNAME%/civa-frontend:latest
echo   Backend:  docker pull %USERNAME%/civa-backend:latest
echo.
echo Share these commands with your team lead!
echo.
pause
