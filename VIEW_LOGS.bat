@echo off
echo ========================================
echo   CIVA Platform - Container Logs
echo ========================================
echo.
echo Press Ctrl+C to stop viewing logs
echo.
docker-compose --env-file .env.docker logs -f
