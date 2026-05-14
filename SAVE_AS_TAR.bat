@echo off
echo ========================================
echo   Save CIVA Images as TAR Files
echo ========================================
echo.

echo This will create TAR files in the current directory:
echo   - civa-frontend.tar (~95 MB)
echo   - civa-backend.tar (~3.07 GB)
echo.
echo Total size: ~3.17 GB
echo.
pause

echo.
echo [1/2] Saving frontend image...
docker save civa-frontend:latest -o civa-frontend.tar

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to save frontend image
    pause
    exit /b 1
)

echo ✅ Frontend saved: civa-frontend.tar

echo.
echo [2/2] Saving backend image (this may take 5-10 minutes)...
docker save civa-backend:latest -o civa-backend.tar

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to save backend image
    pause
    exit /b 1
)

echo ✅ Backend saved: civa-backend.tar

echo.
echo ========================================
echo   ✅ TAR Files Created Successfully!
echo ========================================
echo.
echo Files created:
dir /b civa-*.tar
echo.
echo Next steps:
echo 1. Upload these files to Google Drive / OneDrive / Dropbox
echo 2. Share the link with your team lead
echo 3. Or copy to USB drive for hand delivery
echo.
echo Team lead will load them with:
echo   docker load -i civa-frontend.tar
echo   docker load -i civa-backend.tar
echo.
pause
