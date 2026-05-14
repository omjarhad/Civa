@echo off
echo ========================================
echo   CIVA Platform - Starting Containers
echo ========================================
echo.

echo [1/3] Starting Docker containers...
docker-compose --env-file .env.docker up -d

echo.
echo [2/3] Waiting for services to start...
timeout /t 10 /nobreak >nul

echo.
echo [3/3] Checking container status...
docker-compose --env-file .env.docker ps

echo.
echo ========================================
echo   CIVA Platform Started Successfully!
echo ========================================
echo.
echo Access the application:
echo   Frontend:  http://localhost
echo   Backend:   http://localhost:8000
echo   API Docs:  http://localhost:8000/docs
echo   Health:    http://localhost:8000/health
echo.
echo To view logs:
echo   docker-compose --env-file .env.docker logs -f
echo.
echo To stop:
echo   docker-compose --env-file .env.docker down
echo.
pause
