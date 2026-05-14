@echo off
echo ========================================
echo   CIVA - Fixed Docker Build
echo ========================================
echo.
echo Building with resolved dependencies...
echo This will take 10-15 minutes.
echo.

REM Stop any running containers
docker-compose down 2>nul

echo Building images with fixed dependencies...
echo.

docker-compose -f docker-compose.fixed.yml --env-file .env.docker build

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed!
    echo.
    echo Check the error message above.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Build Complete! Starting services...
echo ========================================
echo.

docker-compose -f docker-compose.fixed.yml --env-file .env.docker up -d

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to start services!
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Success! Services are running
echo ========================================
echo.

timeout /t 5 /nobreak >nul

echo Checking service status...
docker-compose -f docker-compose.fixed.yml ps

echo.
echo Frontend: http://localhost
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo View logs: docker-compose -f docker-compose.fixed.yml logs -f
echo Stop:      docker-compose -f docker-compose.fixed.yml down
echo.

pause
