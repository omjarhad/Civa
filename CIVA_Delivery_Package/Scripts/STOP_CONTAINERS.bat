@echo off
echo ========================================
echo   CIVA Platform - Stopping Containers
echo ========================================
echo.

echo Stopping all containers...
docker-compose --env-file .env.docker down

echo.
echo ========================================
echo   All Containers Stopped Successfully!
echo ========================================
echo.
pause
