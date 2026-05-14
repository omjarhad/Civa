# Backend Dockerfile for CIVA Platform
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Set environment variables with increased timeouts
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_DEFAULT_TIMEOUT=300 \
    PIP_RETRIES=5

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies with increased timeout and retries
# Split into smaller chunks to avoid timeout on large packages
RUN pip install --default-timeout=300 --retries 5 \
    fastapi==0.109.0 \
    uvicorn[standard]==0.27.0 \
    pydantic>=2.0.0 \
    email-validator>=2.0.0 \
    pydantic-settings>=2.0.0 \
    python-dotenv==1.0.0 \
    python-multipart==0.0.9 \
    python-jose[cryptography]==3.3.0 \
    PyJWT==2.8.0 \
    passlib[bcrypt]==1.7.4 \
    httpx==0.26.0 \
    slowapi>=0.1.9 \
    pymongo>=4.6.0 \
    motor>=3.3.0

# Install ML packages separately (these are large and may timeout)
RUN pip install --default-timeout=300 --retries 5 \
    torch>=2.0.0 || \
    pip install --default-timeout=300 --retries 5 torch>=2.0.0 || \
    pip install --default-timeout=300 --retries 5 torch>=2.0.0

RUN pip install --default-timeout=300 --retries 5 \
    transformers>=4.30.0 \
    sentencepiece>=0.1.99

# Install remaining packages
RUN pip install --default-timeout=300 --retries 5 \
    langchain>=0.1.0 \
    langchain-openai>=0.0.5 \
    langchain-community>=0.0.20 \
    chromadb>=0.4.0 \
    pypdf>=3.0.0 \
    python-docx>=1.0.0 \
    tiktoken>=0.5.0

# Copy application code
COPY . .

# Create directory for ChromaDB
RUN mkdir -p /app/chroma_db

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
