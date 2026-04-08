# CIVA Backend - FastAPI + LangChain

AI-powered backend for the CIVA ISO Compliance Platform.

## Tech Stack

- **FastAPI** - Modern Python web framework
- **LangChain** - AI orchestration and prompt management
- **OpenAI** - GPT-4o-mini for AI generation
- **Pydantic** - Data validation and settings management

## Setup

1. **Create virtual environment**
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your API keys
```

4. **Run development server**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

5. **Access API documentation**
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Documents
- `POST /api/documents/generate` - Generate ISO documents
- `GET /api/documents/health` - Health check

### Chat
- `POST /api/chat/message` - Send chat message
- `GET /api/chat/health` - Health check

### Quiz
- `POST /api/quiz/generate` - Generate training quiz
- `GET /api/quiz/health` - Health check

### Audit
- `POST /api/audit/generate` - Generate audit checklist
- `GET /api/audit/health` - Health check

### Vault
- `POST /api/vault/upload` - Upload document
- `POST /api/vault/chat` - Chat with document
- `GET /api/vault/health` - Health check

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration settings
│   ├── models/              # Pydantic models
│   │   ├── document.py
│   │   ├── chat.py
│   │   ├── quiz.py
│   │   └── audit.py
│   ├── routers/             # API routes
│   │   ├── documents.py
│   │   ├── chat.py
│   │   ├── quiz.py
│   │   ├── audit.py
│   │   └── vault.py
│   └── services/            # Business logic
│       └── langchain_service.py
├── requirements.txt         # Python dependencies
├── .env.example            # Environment template
└── README.md               # This file
```

## Development

### Run with auto-reload
```bash
uvicorn app.main:app --reload --port 8000
```

### Run in production
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Test endpoints
```bash
# Health check
curl http://localhost:8000/health

# Generate document
curl -X POST http://localhost:8000/api/documents/generate \
  -H "Content-Type: application/json" \
  -d '{"type":"policy","topic":"Data Security Policy","format":"policy"}'
```

## Environment Variables

Required:
- `OPENAI_API_KEY` - Your OpenAI API key
- `SECRET_KEY` - Secret key for JWT tokens

Optional:
- `DATABASE_URL` - PostgreSQL connection string
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_KEY` - Supabase service key
- `CORS_ORIGINS` - Allowed CORS origins

## Deployment

### Docker
```bash
docker build -t civa-backend .
docker run -p 8000:8000 --env-file .env civa-backend
```

### Render/Railway
1. Connect your repository
2. Set environment variables
3. Deploy with: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
