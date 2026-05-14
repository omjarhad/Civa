# 🐳 CIVA Docker Delivery Package

## For Team Lead

This package contains everything needed to run CIVA in Docker.

---

## 📦 What's Included

### Docker Files:
- `Dockerfile` - Frontend production image
- `backend/Dockerfile` - Backend full-featured image
- `backend/Dockerfile.optimized` - Backend fast-build image
- `docker-compose.yml` - Full production setup
- `docker-compose.fast.yml` - Fast build version
- `docker-compose.dev.yml` - Development with hot reload

### Configuration:
- `.env.docker.example` - Environment variables template
- `nginx.conf` - Nginx configuration for frontend
- `.dockerignore` - Build optimization
- `backend/.dockerignore` - Backend build optimization

### Scripts:
- `BUILD_FAST.bat` - Quick build (5-7 minutes)
- `BUILD_DOCKER_IMAGES.bat` - Full build (15-20 minutes)
- `START_DOCKER.bat` - Start services
- `STOP_DOCKER.bat` - Stop services
- `BUILD_AND_RUN.bat` - Build and start in one command

### Documentation:
- `DOCKER_GUIDE.md` - Complete Docker guide
- `DOCKER_QUICK_START.md` - Quick start guide
- `INSTALL_DOCKER.md` - Docker installation guide

---

## 🚀 Quick Start for Team Lead

### Option 1: Fast Build (Recommended for testing)

```bash
# 1. Setup environment
copy .env.docker.example .env.docker
# Edit .env.docker with your values

# 2. Build and run (5-7 minutes)
BUILD_FAST.bat
```

### Option 2: Full Build (All features)

```bash
# 1. Setup environment
copy .env.docker.example .env.docker
# Edit .env.docker with your values

# 2. Build and run (15-20 minutes)
BUILD_DOCKER_IMAGES.bat
```

### Option 3: One Command

```bash
# Setup environment first
copy .env.docker.example .env.docker

# Build and run
BUILD_AND_RUN.bat
```

---

## 📊 Build Comparison

| Version | Build Time | Size | Features |
|---------|-----------|------|----------|
| **Fast** | 5-7 min | ~400MB | Core features, no translation |
| **Full** | 15-20 min | ~800MB | All features + 14-language translation |

---

## 🔧 Required Environment Variables

Edit `.env.docker` with these values:

```env
# Required
OPENAI_API_KEY=sk-your-key-here
MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/
SECRET_KEY=your-32-char-secret-key

# Optional
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
```

---

## 🎯 Access Points

After starting:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

---

## 📝 Common Commands

```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart
docker-compose restart

# Check status
docker-compose ps

# Clean up
docker-compose down -v
docker system prune -a
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────┐
│      Docker Network (Bridge)        │
│                                     │
│  ┌──────────────┐  ┌─────────────┐│
│  │   Frontend   │  │   Backend   ││
│  │   (Nginx)    │─▶│  (FastAPI)  ││
│  │   Port: 80   │  │  Port: 8000 ││
│  └──────────────┘  └─────────────┘│
│                          │         │
│                          ▼         │
│                   ┌──────────────┐ │
│                   │  ChromaDB    │ │
│                   │  (Volume)    │ │
│                   └──────────────┘ │
└─────────────────────────────────────┘
              │
              ▼
       ┌──────────────┐
       │  MongoDB     │
       │   Atlas      │
       └──────────────┘
```

---

## 📦 Docker Images

After build, you'll have:

1. **civa-backend**
   - Base: Python 3.11-slim
   - Size: 400MB (fast) or 800MB (full)
   - Port: 8000

2. **civa-frontend**
   - Base: Nginx Alpine
   - Size: ~25MB
   - Port: 80

---

## 🚢 Deployment Options

### Push to Docker Hub

```bash
# Tag images
docker tag civa-backend:latest yourusername/civa-backend:latest
docker tag civa-frontend:latest yourusername/civa-frontend:latest

# Push
docker push yourusername/civa-backend:latest
docker push yourusername/civa-frontend:latest
```

### Export as TAR files

```bash
# Export images
docker save civa-backend:latest -o civa-backend.tar
docker save civa-frontend:latest -o civa-frontend.tar

# Import on another machine
docker load -i civa-backend.tar
docker load -i civa-frontend.tar
```

---

## ✅ Verification Checklist

- [ ] Docker Desktop installed and running
- [ ] `.env.docker` configured with all required values
- [ ] Build completed successfully
- [ ] Both containers running: `docker-compose ps`
- [ ] Frontend accessible at http://localhost
- [ ] Backend accessible at http://localhost:8000
- [ ] API docs accessible at http://localhost:8000/docs
- [ ] Can create account and sign in
- [ ] All 5 AI agents working

---

## 🐛 Troubleshooting

### Build takes too long?
Use `BUILD_FAST.bat` instead - builds in 5-7 minutes.

### Port conflicts?
Edit `docker-compose.yml` to change ports:
```yaml
ports:
  - "8080:80"    # Frontend on 8080
  - "8001:8000"  # Backend on 8001
```

### Out of disk space?
```bash
docker system prune -a --volumes
```

---

## 📞 Support

For issues, check:
1. `DOCKER_GUIDE.md` - Comprehensive guide
2. `DOCKER_QUICK_START.md` - Quick troubleshooting
3. Docker logs: `docker-compose logs`

---

## 📄 Files to Share with Team

**Minimum required:**
- All `Dockerfile*` files
- All `docker-compose*.yml` files
- `.env.docker.example`
- `nginx.conf`
- `.dockerignore` files
- `BUILD_FAST.bat` or `BUILD_DOCKER_IMAGES.bat`

**Recommended:**
- All documentation (`.md` files)
- All helper scripts (`.bat` files)

---

**Package prepared by**: AI Assistant
**Date**: May 8, 2026
**Docker Version**: 29.4.2+
**Docker Compose Version**: 5.1.3+
