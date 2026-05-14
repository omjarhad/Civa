@echo off
echo ========================================
echo   CIVA Platform - Docker Shutdown
echo ========================================
echo.

echo Stopping all containers...
docker-compose down

echo.
echo ========================================
echo   All containers stopped!
echo ========================================
echo.

pause
