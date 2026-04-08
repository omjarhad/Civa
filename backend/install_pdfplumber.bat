@echo off
echo ========================================
echo Installing pdfplumber for better PDF extraction
echo ========================================
echo.

cd backend
call venv\Scripts\activate

echo Installing pdfplumber...
pip install pdfplumber

echo.
echo ========================================
echo Installation complete!
echo ========================================
echo.
echo pdfplumber provides better PDF text extraction with layout preservation
echo Your documents will now be chunked more accurately
echo.
pause
