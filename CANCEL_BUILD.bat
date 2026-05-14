@echo off
echo Canceling Docker build and cleaning up...
echo.

docker-compose down
docker system prune -f

echo.
echo Build canceled and cleaned up.
echo.
pause
