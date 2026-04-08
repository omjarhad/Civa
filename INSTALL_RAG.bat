@echo off
echo ========================================
echo Installing RAG Dependencies
echo ========================================
echo.

cd backend
call venv\Scripts\activate.bat

echo Installing ChromaDB...
pip install chromadb==0.4.22

echo Installing LangChain Community...
pip install langchain-community==0.0.38

echo Installing Tiktoken...
pip install tiktoken==0.5.2

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Now restart your backend:
echo   cd backend
echo   venv\Scripts\activate.bat
echo   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
echo.
pause
