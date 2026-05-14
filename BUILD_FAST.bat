@echo off
echo ========================================
echo   CIVA - Fast Docker Build
echo ========================================
echo.
echo This optimized build will complete in 5-7 minutes
echo (without heavy ML translation packages)
echo.

REM Cancel current build if running
docker-compose down 2>nul

echo Building optimized images...
echo.

docker-compose -f docker-compose.fast.yml --env-file .env.docker build

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Build Complete! Starting services...
echo ========================================
echo.

docker-compose -f docker-compose.fast.yml --env-file .env.docker up -d

echo.
echo Services started!
echo.
echo Frontend: http://localhost
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo View logs: docker-compose -f docker-compose.fast.yml logs -f
echo Stop:      docker-compose -f docker-compose.fast.yml down
echo.

pause
