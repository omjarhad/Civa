@echo off
echo ========================================
echo   Prepare Delivery Package for Team Lead
echo ========================================
echo.

set PACKAGE_DIR=CIVA_Delivery_Package
set DOCS_DIR=%PACKAGE_DIR%\Documentation
set CONFIG_DIR=%PACKAGE_DIR%\Configuration
set SCRIPTS_DIR=%PACKAGE_DIR%\Scripts

echo Creating delivery package folder structure...
echo.

REM Create directories
if exist %PACKAGE_DIR% rmdir /s /q %PACKAGE_DIR%
mkdir %PACKAGE_DIR%
mkdir %DOCS_DIR%
mkdir %CONFIG_DIR%
mkdir %SCRIPTS_DIR%

echo [1/4] Copying configuration files...
copy docker-compose.yml %CONFIG_DIR%\ >nul
copy nginx.conf %CONFIG_DIR%\ >nul
copy .env.docker.example %CONFIG_DIR%\ >nul
echo ✅ Configuration files copied

echo.
echo [2/4] Copying documentation...
copy START_PROJECT.md %DOCS_DIR%\ >nul
copy DEPLOYMENT_SUCCESS.md %DOCS_DIR%\ >nul
copy PRODUCTION_HOSTING_REQUIREMENTS.md %DOCS_DIR%\ >nul
copy SEND_DOCKER_IMAGES_GUIDE.md %DOCS_DIR%\ >nul
copy DOCKER_GUIDE.md %DOCS_DIR%\ >nul 2>nul
copy FINAL_STATUS_REPORT.md %DOCS_DIR%\ >nul
copy DOCKER_IMAGES_READY.md %DOCS_DIR%\ >nul
echo ✅ Documentation copied

echo.
echo [3/4] Copying helper scripts...
copy START_CONTAINERS.bat %SCRIPTS_DIR%\ >nul
copy STOP_CONTAINERS.bat %SCRIPTS_DIR%\ >nul
copy VIEW_LOGS.bat %SCRIPTS_DIR%\ >nul
echo ✅ Helper scripts copied

echo.
echo [4/4] Creating README for team lead...
(
echo # CIVA Platform - Delivery Package
echo.
echo ## Quick Start
echo.
echo 1. **Get Docker Images**:
echo    - Option A: Pull from Docker Hub ^(if shared^)
echo    - Option B: Load from TAR files ^(if provided^)
echo.
echo 2. **Configure Environment**:
echo    - Copy `Configuration/.env.docker.example` to `.env.docker`
echo    - Edit `.env.docker` with your credentials:
echo      - OPENAI_API_KEY
echo      - MONGODB_URL
echo      - SECRET_KEY
echo.
echo 3. **Start Application**:
echo    ```bash
echo    docker-compose --env-file .env.docker up -d
echo    ```
echo.
echo 4. **Access Application**:
echo    - Frontend: http://localhost
echo    - Backend: http://localhost:8000
echo    - API Docs: http://localhost:8000/docs
echo.
echo ## Documentation
echo.
echo - **START_PROJECT.md** - Quick start guide ^(read this first!^)
echo - **DEPLOYMENT_SUCCESS.md** - Deployment verification
echo - **PRODUCTION_HOSTING_REQUIREMENTS.md** - Server requirements
echo - **SEND_DOCKER_IMAGES_GUIDE.md** - How images were shared
echo.
echo ## Helper Scripts
echo.
echo - **START_CONTAINERS.bat** - Start all services
echo - **STOP_CONTAINERS.bat** - Stop all services
echo - **VIEW_LOGS.bat** - View container logs
echo.
echo ## Support
echo.
echo If you encounter issues, check the documentation or contact the developer.
echo.
echo ## What's Included
echo.
echo - ✅ Frontend ^(React 18 + TypeScript + Nginx^) - 95 MB
echo - ✅ Backend ^(Python + FastAPI + AI Models^) - 3.07 GB
echo - ✅ All 5 AI agents
echo - ✅ 14-language translation
echo - ✅ ChromaDB vector store
echo - ✅ MongoDB Atlas integration
echo - ✅ Complete documentation
) > %PACKAGE_DIR%\README.md

echo ✅ README created

echo.
echo ========================================
echo   ✅ Delivery Package Ready!
echo ========================================
echo.
echo Package location: %PACKAGE_DIR%\
echo.
echo Contents:
echo   📁 Configuration\
echo      - docker-compose.yml
echo      - nginx.conf
echo      - .env.docker.example
echo.
echo   📁 Documentation\
echo      - START_PROJECT.md
echo      - DEPLOYMENT_SUCCESS.md
echo      - PRODUCTION_HOSTING_REQUIREMENTS.md
echo      - And more...
echo.
echo   📁 Scripts\
echo      - START_CONTAINERS.bat
echo      - STOP_CONTAINERS.bat
echo      - VIEW_LOGS.bat
echo.
echo   📄 README.md
echo.
echo Next steps:
echo 1. Add Docker images ^(via Docker Hub or TAR files^)
echo 2. Zip the folder: %PACKAGE_DIR%
echo 3. Send to team lead via email/cloud storage
echo.
echo Opening folder...
start %PACKAGE_DIR%
echo.
pause
