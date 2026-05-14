# 🚀 Docker Quick Start - CIVA Platform

Fast track guide to get CIVA running in Docker.

---

## ⚡ Super Quick Start (5 Minutes)

### 1. Install Docker Desktop

**Download**: https://www.docker.com/products/docker-desktop/

**Install**: 
- Run the installer
- Enable WSL 2
- Restart computer
- Start Docker Desktop

**Verify**:
```bash
docker --version
```

### 2. Setup Environment

```bash
# Copy environment file
copy .env.docker.example .env.docker

# Edit with your values
notepad .env.docker
```

**Required values:**
```env
OPENAI_API_KEY=sk-your-key-here
MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/
SECRET_KEY=your-32-char-secret-key
```

### 3. Build and Run

**Option A: Use the helper script**
```bash
START_DOCKER.bat
```

**Option B: Manual commands**
```bash
# Build images
docker-compose --env-file .env.docker build

# Start services
docker-compose --env-file .env.docker up -d

# View logs
docker-compose logs -f
```

### 4. Access Application

- **Frontend**: http://localhost
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 📦 What Gets Built

### Backend Image
- **Name**: `civa-backend`
- **Size**: ~800MB
- **Base**: Python 3.11
- **Includes**: FastAPI, LangChain, NLLB, ChromaDB

### Frontend Image
- **Name**: `civa-frontend`
- **Size**: ~25MB
- **Base**: Nginx Alpine
- **Includes**: React app (production build)

---

## 🔧 Common Commands

```bash
# View running containers
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Rebuild images
docker-compose build --no-cache

# Clean up
docker-compose down -v
docker system prune -a
```

---

## 🐛 Quick Troubleshooting

### Docker not found?
```bash
# Install Docker Desktop first
# See INSTALL_DOCKER.md
```

### Build fails?
```bash
# Check .env.docker exists
# Verify all required variables are set
# Try: docker-compose build --no-cache
```

### Can't connect to backend?
```bash
# Check backend is running
docker-compose ps

# Check logs
docker-compose logs backend

# Verify MongoDB URL is correct
```

### Port already in use?
```bash
# Stop other services using port 80 or 8000
# Or change ports in docker-compose.yml
```

---

## 📊 Check Status

```bash
# Container status
docker-compose ps

# Health checks
curl http://localhost:8000/health
curl http://localhost/health

# Resource usage
docker stats
```

---

## 🎯 Next Steps

1. ✅ Create an account at http://localhost
2. ✅ Test all 5 AI agents
3. ✅ Upload a document to Vault
4. ✅ Try different languages
5. ✅ Generate an ISO document

---

## 📚 Full Documentation

- **Installation**: See `INSTALL_DOCKER.md`
- **Complete Guide**: See `DOCKER_GUIDE.md`
- **Project Info**: See `START_PROJECT.md`

---

**Ready to deploy?** Your Docker images are production-ready! 🚀
