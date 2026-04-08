@echo off
echo ========================================
echo Starting MongoDB Server...
echo ========================================
echo.

"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "C:\data\db"

pause
