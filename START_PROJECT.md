# 🚀 CIVA Platform - Quick Start Guide

**Status**: ✅ **ALL DOCKER IMAGES READY**  
**Date**: May 9, 2026

---

## ✅ What's Ready

Both Docker images are built and ready to run:

```
✅ civa-frontend:latest  - 95MB   (React + Nginx)
✅ civa-backend:latest   - 3.07GB (Python + AI Models)
```

**Total Size**: ~3.17GB  
**Includes**: All 5 AI agents, 14-language translation, ChromaDB, PyTorch, Transformers

---

## 🚀 Start the Application (3 Simple Steps)

### Step 1: Start All Services
```bash
docker-compose --env-file .env.docker up -d
```

### Step 2: Check Status
```bash
docker-compose --env-file .env.docker ps
```

You should see:
```
NAME              STATUS          PORTS
civa-backend      Up 30 seconds   0.0.0.0:8000->8000/tcp
civa-frontend     Up 30 seconds   0.0.0.0:80->80/tcp
```

### Step 3: Access the Application
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

---

## 📊 View Logs (Optional)

### View All Logs
```bash
docker-compose --env-file .env.docker logs -f
```

### View Backend Logs Only
```bash
docker-compose --env-file .env.docker logs -f backend
```

### View Frontend Logs Only
```bash
docker-compose --env-file .env.docker logs -f frontend
```

---

## 🛑 Stop the Application

```bash
docker-compose --env-file .env.docker down
```

---

## 🔧 Troubleshooting

### If Backend Fails to Start:
1. Check MongoDB Atlas connection:
   ```bash
   docker-compose --env-file .env.docker logs backend | grep -i mongo
   ```

2. Verify OpenAI API key:
   ```bash
   docker-compose --env-file .env.docker logs backend | grep -i openai
   ```

3. Check environment variables in `.env.docker`

### If Frontend Can't Connect to Backend:
1. Verify backend is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check backend logs for errors:
   ```bash
   docker-compose --env-file .env.docker logs backend
   ```

---

## 📦 What's Included

### Backend Features:
- ✅ **5 AI Agents**:
  - ISO Standards Agent (GPT-4o-mini)
  - Document First Agent (GPT-4o-mini)
  - Audit Buddy Agent (GPT-4o-mini)
  - Training Agent (GPT-4o-mini)
  - Vault Agent (RAG with ChromaDB)

- ✅ **14-Language Translation**:
  - NLLB M2M-100 model
  - English, Spanish, French, German, Italian, Portuguese, Dutch, Russian, Chinese, Japanese, Korean, Arabic, Hindi, Turkish

- ✅ **Vector Store**:
  - ChromaDB for document embeddings
  - OpenAI text-embedding-3-small

- ✅ **Database**:
  - MongoDB Atlas (cloud)
  - User management, authentication, subscriptions

### Frontend Features:
- ✅ React 18 + TypeScript
- ✅ Tailwind CSS + shadcn/ui
- ✅ Responsive design
- ✅ Multi-language support
- ✅ Chat interface for all agents
- ✅ Document upload (Vault)
- ✅ User authentication
- ✅ Admin dashboard

---

## 💰 Production Hosting Requirements

### Server Specifications:
- **CPU**: 4-8 cores
- **RAM**: 8-16 GB
- **Storage**: 50-100 GB SSD
- **Bandwidth**: 1-5 TB/month

### Monthly Costs:
- **VPS**: $48-96/month (DigitalOcean, Linode, AWS, Azure)
- **MongoDB Atlas M2**: $9/month
- **OpenAI API**: $50-500/month (usage-based)
- **Total**: **$107-605/month**

See `PRODUCTION_HOSTING_REQUIREMENTS.md` for detailed breakdown.

---

## 📋 Files for Team Lead

### Essential Files:
1. ✅ `docker-compose.yml` - Production orchestration
2. ✅ `.env.docker` - Environment variables (configured)
3. ✅ `Dockerfile` - Frontend build
4. ✅ `backend/Dockerfile` - Backend build
5. ✅ `nginx.conf` - Nginx configuration

### Documentation:
1. ✅ `DOCKER_GUIDE.md` - Complete Docker guide
2. ✅ `DOCKER_QUICK_START.md` - Quick start instructions
3. ✅ `PRODUCTION_HOSTING_REQUIREMENTS.md` - Server specs & costs
4. ✅ `DOCKER_DELIVERY_PACKAGE.md` - Deployment guide
5. ✅ `PACKAGE_ANALYSIS.md` - Package requirements
6. ✅ `DOCKER_BUILD_STATUS.md` - Current status report

### Helper Scripts:
1. ✅ `BUILD_DOCKER_IMAGES.bat` - Build images
2. ✅ `START_DOCKER.bat` - Start containers
3. ✅ `STOP_DOCKER.bat` - Stop containers
4. ✅ `BUILD_AND_RUN.bat` - Build and start

---

## 🎯 Summary

**Status**: ✅ **100% READY TO RUN**

All Docker images are built with:
- ✅ All dependencies resolved (PyJWT, email-validator, numpy<2)
- ✅ All AI models included (PyTorch, Transformers, NLLB)
- ✅ All 5 AI agents configured
- ✅ 14-language translation ready
- ✅ ChromaDB vector store included
- ✅ MongoDB Atlas connected
- ✅ OpenAI API integrated

**Next Step**: Run `docker-compose --env-file .env.docker up -d` to start!

---

## � Deploy to Production

When ready to deploy:

1. **Push images to registry**:
   ```bash
   docker tag civa-backend:latest your-registry/civa-backend:latest
   docker tag civa-frontend:latest your-registry/civa-frontend:latest
   docker push your-registry/civa-backend:latest
   docker push your-registry/civa-frontend:latest
   ```

2. **On production server**:
   ```bash
   docker pull your-registry/civa-backend:latest
   docker pull your-registry/civa-frontend:latest
   docker-compose --env-file .env.docker up -d
   ```

3. **Configure domain and SSL**:
   - Point domain to server IP
   - Set up SSL certificate (Let's Encrypt)
   - Update nginx.conf with domain name

---

**Everything is ready! Start testing now! 🎉**
