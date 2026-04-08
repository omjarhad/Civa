@echo off
echo Installing RAG dependencies...
cd backend
call venv\Scripts\activate.bat
pip install chromadb==0.4.22
pip install langchain-community==0.0.38
pip install tiktoken==0.5.2
echo.
echo Installation complete!
echo Now restart your backend with:
echo uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
pause
