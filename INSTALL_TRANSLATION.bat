@echo off
echo ========================================
echo CIVA Translation Service Setup
echo Installing NLLB M2M-100 Dependencies
echo ========================================
echo.

cd backend

echo Activating virtual environment...
call venv\Scripts\activate

echo.
echo Installing translation dependencies...
pip install transformers==4.36.0
pip install torch==2.1.0
pip install sentencepiece==0.1.99
pip install protobuf==4.25.1

echo.
echo ========================================
echo Pre-downloading NLLB model (2.4GB)...
echo This may take several minutes...
echo ========================================
python -c "from transformers import AutoTokenizer, AutoModelForSeq2SeqLM; print('Downloading tokenizer...'); AutoTokenizer.from_pretrained('facebook/nllb-200-distilled-600M'); print('Downloading model...'); AutoModelForSeq2SeqLM.from_pretrained('facebook/nllb-200-distilled-600M'); print('Model downloaded successfully!')"

echo.
echo ========================================
echo Translation Service Setup Complete!
echo ========================================
echo.
echo The NLLB M2M-100 model is now installed.
echo Start the backend server to use translation features.
echo.
pause
