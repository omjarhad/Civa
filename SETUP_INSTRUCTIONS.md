# 🚀 CIVA Platform Setup Instructions

## Complete Setup Guide for LangChain + FastAPI Architecture

---

## 📦 What You Have Now

```
✅ Complete FastAPI Backend (Python)
✅ LangChain AI Integration
✅ Frontend API Client (TypeScript)
✅ React Hooks for API calls
✅ Docker Support
✅ Comprehensive Documentation
```

---

## 🎯 Setup Steps

### Step 1: Install Python Dependencies (5 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
venv\Scripts\Activate.ps1
# Windows (CMD):
venv\Scripts\activate.bat
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Verify installation
python -c "import fastapi; import langchain; print('✅ Dependencies installed!')"
```

### Step 2: Configure Environment (2 minutes)

```bash
# Still in backend/ directory
cp .env.example .env

# Open .env in your editor and add:
```

**backend/.env:**
```env
OPENAI_API_KEY=sk-your_actual_openai_key_here
SECRET_KEY=your_random_secret_key_here
OPENAI_MODEL=gpt-4o-mini
CORS_ORIGINS=http://localhost:8080,http://localhost:5173
```

**Get your OpenAI API key:**
1. Go to https://platform.openai.com/api-keys
2. Create new secret key
3. Copy and paste into .env

**Generate SECRET_KEY:**
```bash
# Windows PowerShell:
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})

# Linux/Mac:
openssl rand -hex 32
```

### Step 3: Configure Frontend (1 minute)

```bash
# Go back to root directory
cd ..

# Edit .env file (create if doesn't exist)
```

**Root .env:**
```env
VITE_API_URL=http://localhost:8000
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_PROJECT_ID=your_google_project_id
VITE_GOOGLE_CLIENT_SECRET=your_google_client_secret
VITE_APP_URL=http://localhost:8080
```

### Step 4: Start Backend (1 minute)

**Open Terminal 1:**

```bash
cd backend

# Windows:
start.bat

# Linux/Mac:
chmod +x start.sh
./start.sh

# Or manually:
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**You should see:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Step 5: Test Backend (1 minute)

**Open Terminal 2:**

```bash
# Test health endpoint
curl http://localhost:8000/health

# Expected response:
# {"status":"healthy"}

# Or open in browser:
# http://localhost:8000/docs
```

### Step 6: Start Frontend (1 minute)

**Keep Terminal 1 running, use Terminal 2:**

```bash
# From root directory
npm install  # If not already done
npm run dev
```

**You should see:**
```
VITE v5.4.1  ready in 500 ms

➜  Local:   http://localhost:8080/
➜  Network: use --host to expose
```

### Step 7: Verify Everything Works (2 minutes)

1. **Open Browser**: http://localhost:8080
2. **Check Backend**: http://localhost:8000/docs
3. **Test API**: Try generating a document

---

## 🧪 Quick Test

### Test 1: Backend Health

```bash
curl http://localhost:8000/health
```

**Expected:** `{"status":"healthy"}`

### Test 2: Generate Document

```bash
curl -X POST http://localhost:8000/api/documents/generate \
  -H "Content-Type: application/json" \
  -d '{
    "type": "policy",
    "topic": "Test Security Policy",
    "format": "policy",
    "industry": "technology"
  }'
```

**Expected:** JSON response with document content

### Test 3: Chat

```bash
curl -X POST http://localhost:8000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is ISO 9001?",
    "conversationHistory": []
  }'
```

**Expected:** JSON response with AI answer

### Test 4: Run Test Suite

```bash
cd backend
python test_api.py
```

**Expected:** All tests pass ✓

---

## 🐳 Docker Setup (Alternative)

If you prefer Docker:

```bash
# 1. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your keys

# 2. Start everything
docker-compose up --build

# 3. Access services
# Frontend: http://localhost:8080
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

---

## 🔧 Troubleshooting

### Issue: "Python not found"

**Solution:**
```bash
# Install Python 3.11+
# Windows: Download from python.org
# Mac: brew install python@3.11
# Linux: sudo apt install python3.11
```

### Issue: "pip not found"

**Solution:**
```bash
python -m ensurepip --upgrade
```

### Issue: "Module not found"

**Solution:**
```bash
cd backend
pip install -r requirements.txt
```

### Issue: "OpenAI API key not configured"

**Solution:**
- Check `backend/.env` exists
- Verify `OPENAI_API_KEY=sk-...` is set
- Restart backend server

### Issue: "Port 8000 already in use"

**Solution:**
```bash
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:8000 | xargs kill -9
```

### Issue: "Cannot connect to backend"

**Solution:**
1. Verify backend is running: `curl http://localhost:8000/health`
2. Check `.env` has `VITE_API_URL=http://localhost:8000`
3. Check CORS settings in `backend/app/config.py`
4. Restart frontend: `npm run dev`

### Issue: "CORS error"

**Solution:**
Edit `backend/app/config.py`:
```python
CORS_ORIGINS: List[str] = [
    "http://localhost:8080",
    "http://localhost:5173",
    "http://localhost:3000"
]
```

---

## 📚 Next Steps

### 1. Explore API Documentation
- Open: http://localhost:8000/docs
- Try interactive API testing
- Review request/response schemas

### 2. Test Each Feature
- **ISO Standards**: Chat with AI about ISO standards
- **Document First**: Generate a policy document
- **Audit Buddy**: Create an audit checklist
- **Training**: Generate a quiz
- **Vault**: Upload and chat with documents

### 3. Update Frontend Components
See [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) for:
- How to update components
- Code examples
- Migration steps

### 4. Deploy to Production
See [README_NEW.md](README_NEW.md) for:
- Deployment instructions
- Environment configuration
- Production best practices

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [QUICKSTART.md](QUICKSTART.md) | Quick start guide |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture |
| [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) | Migration instructions |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Implementation summary |
| [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) | Task checklist |
| [README_NEW.md](README_NEW.md) | Complete README |
| [backend/README.md](backend/README.md) | Backend docs |

---

## ✅ Verification Checklist

- [ ] Python 3.11+ installed
- [ ] Node.js 18+ installed
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Backend `.env` configured
- [ ] Frontend `.env` configured
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Health check returns healthy
- [ ] Can access API docs
- [ ] Can generate document via API
- [ ] Can generate document via UI
- [ ] All 5 agents accessible

---

## 🎉 Success!

If all checks pass, you're ready to:
1. ✅ Develop new features
2. ✅ Integrate frontend components
3. ✅ Deploy to production
4. ✅ Scale your application

---

## 🆘 Need Help?

1. **Check Documentation**: Review all .md files
2. **Check Logs**: Look at terminal output
3. **Test Independently**: Test backend with curl first
4. **Verify Environment**: Double-check .env files
5. **Check Versions**: Ensure Python 3.11+ and Node 18+

---

## 📞 Support

- **Documentation**: See all .md files in root directory
- **API Docs**: http://localhost:8000/docs
- **Backend Logs**: Check terminal running backend
- **Frontend Logs**: Check browser console

---

**Setup Time**: ~15 minutes
**Difficulty**: Easy
**Status**: Ready to Use! 🚀

---

**Last Updated**: [Current Date]
**Version**: 2.0.0
