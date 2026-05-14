@echo off
echo ========================================
echo   Build and Push Lightweight Backend
echo   (Without PyTorch - No Translation)
echo ========================================
echo.

echo This will create a smaller backend image WITHOUT:
echo   - PyTorch (saves 4.88 GB)
echo   - Transformers (saves 238 MB)
echo   - SentencePiece (saves 50 MB)
echo.
echo Total size: ~1-2 GB (instead of 9 GB)
echo.
echo ⚠️  WARNING: Translation feature will NOT work!
echo ✅  All other features will work (4 AI agents, Vault, etc.)
echo.
pause

echo.
echo [1/3] Building lightweight backend image...
docker build -f backend/Dockerfile.no-ml -t civa-backend-lite:latest backend

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Build failed!
    pause
    exit /b 1
)

echo.
echo ✅ Lightweight image built successfully!
echo.

echo [2/3] Tagging for Docker Hub...
docker tag civa-backend-lite:latest omjarhad/civa-backend-lite:latest

echo.
echo [3/3] Pushing to Docker Hub...
docker push omjarhad/civa-backend-lite:latest

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Push failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo   ✅ Lightweight Backend Pushed!
echo ========================================
echo.
echo Image: omjarhad/civa-backend-lite:latest
echo Size: ~1-2 GB (much smaller!)
echo.
echo Team lead can pull with:
echo   docker pull omjarhad/civa-backend-lite:latest
echo.
echo ⚠️  NOTE: This version does NOT have translation!
echo.
echo For full version with translation:
echo   - Use the TAR file (civa-backend.tar)
echo   - Upload to Google Drive
echo.
pause
