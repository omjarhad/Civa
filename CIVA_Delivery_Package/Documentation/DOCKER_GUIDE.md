# 🐳 Docker Deployment Guide - CIVA Platform

Complete guide to containerize and deploy the CIVA platform using Docker.

---

## 📋 Prerequisites

- Docker Desktop installed ([download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key

---

## 🚀 Quick Start

### 1. Setup Environment Variables

```bash
# Copy the example file
cp .env.docker.example .env.docker

# Edit with your values
# Windows: notepad .env.docker
# Mac/Linux: nano .env.docker
```

**Required variables:**
```env
OPENAI_API_KEY=sk-your-key-here
MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/
SECRET_KEY=generate-with-openssl-rand-hex-32
```

### 2. Build and Run (Production)

```bash
# Build and start all services
docker-compose --env-file .env.docker up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Access the application:**
- Frontend: http://localhost:80
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### 3. Development Mode (Hot Reload)

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml --env-file .env.docker up

# Backend will reload on code changes
# Frontend will reload on code changes
```

---

## 📦 Docker Images

### Backend Image
- **Base**: Python 3.11 slim
- **Size**: ~800MB (with ML dependencies)
- **Port**: 8000
- **Health Check**: `/health` endpoint

### Frontend Image
- **Base**: Node 18 Alpine (build) + Nginx Alpine (runtime)
- **Size**: ~25MB (production)
- **Port**: 80
- **Multi-stage**: Optimized for production

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│           Docker Network                │
│                                         │
│  ┌──────────────┐    ┌──────────────┐ │
│  │   Frontend   │    │   Backend    │ │
│  │   (Nginx)    │───▶│  (FastAPI)   │ │
│  │   Port: 80   │    │  Port: 8000  │ │
│  └──────────────┘    └──────────────┘ │
│                            │           │
│                            ▼           │
│                     ┌──────────────┐  │
│                     │  ChromaDB    │  │
│                     │   (Volume)   │  │
│                     └──────────────┘  │
└─────────────────────────────────────────┘
           │
           ▼
    ┌──────────────┐
    │  MongoDB     │
    │   Atlas      │
    │  (External)  │
    └──────────────┘
```

---

## 🔧 Docker Commands

### Build Commands

```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build backend
docker-compose build frontend

# Build without cache
docker-compose build --no-cache

# Build with specific tag
docker build -t civa-backend:v1.0 ./backend
docker build -t civa-frontend:v1.0 .
```

### Run Commands

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d backend

# Start with logs
docker-compose up

# Restart services
docker-compose restart

# Stop services
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Logs & Debugging

```bash
# View all logs
docker-compose logs

# Follow logs
docker-compose logs -f

# View specific service logs
docker-compose logs backend
docker-compose logs frontend

# Last 100 lines
docker-compose logs --tail=100

# Execute command in container
docker-compose exec backend bash
docker-compose exec frontend sh

# Check container status
docker-compose ps

# View resource usage
docker stats
```

### Maintenance Commands

```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove unused networks
docker network prune

# Clean everything
docker system prune -a --volumes

# View disk usage
docker system df
```

---

## 🔍 Health Checks

### Backend Health Check
```bash
curl http://localhost:8000/health
# Expected: {"status":"healthy"}
```

### Frontend Health Check
```bash
curl http://localhost:80/health
# Expected: healthy
```

### Container Health Status
```bash
docker-compose ps
# Look for "healthy" status
```

---

## 📊 Monitoring

### View Container Stats
```bash
docker stats civa-backend civa-frontend
```

### Check Logs for Errors
```bash
# Backend errors
docker-compose logs backend | grep -i error

# Frontend errors
docker-compose logs frontend | grep -i error
```

### Inspect Container
```bash
docker inspect civa-backend
docker inspect civa-frontend
```

---

## 🔐 Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env.docker` to Git
- ✅ Use strong SECRET_KEY (32+ characters)
- ✅ Rotate API keys regularly
- ✅ Use different keys for dev/prod

### 2. Network Security
```yaml
# Isolate services in custom network
networks:
  civa-network:
    driver: bridge
```

### 3. Volume Permissions
```bash
# Set proper permissions for volumes
docker-compose exec backend chown -R nobody:nogroup /app/chroma_db
```

### 4. Image Security
```bash
# Scan images for vulnerabilities
docker scan civa-backend:latest
docker scan civa-frontend:latest
```

---

## 🚢 Production Deployment

### Option 1: Docker Hub

```bash
# Login to Docker Hub
docker login

# Tag images
docker tag civa-backend:latest yourusername/civa-backend:latest
docker tag civa-frontend:latest yourusername/civa-frontend:latest

# Push images
docker push yourusername/civa-backend:latest
docker push yourusername/civa-frontend:latest

# Pull and run on server
docker pull yourusername/civa-backend:latest
docker pull yourusername/civa-frontend:latest
docker-compose up -d
```

### Option 2: AWS ECR

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

# Tag images
docker tag civa-backend:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/civa-backend:latest

# Push to ECR
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/civa-backend:latest
```

### Option 3: DigitalOcean App Platform

```bash
# Use doctl CLI
doctl apps create --spec .do/app.yaml
```

### Option 4: Render

```bash
# Use render.yaml for configuration
# Render will auto-build from Dockerfile
```

---

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
# .github/workflows/docker-build.yml
name: Build and Push Docker Images

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Backend
        run: docker build -t civa-backend ./backend
      
      - name: Build Frontend
        run: docker build -t civa-frontend .
      
      - name: Push to Registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push civa-backend:latest
          docker push civa-frontend:latest
```

---

## 🐛 Troubleshooting

### Issue: Backend won't start

**Check logs:**
```bash
docker-compose logs backend
```

**Common causes:**
- Missing environment variables
- MongoDB connection failed
- Port 8000 already in use

**Solution:**
```bash
# Check environment variables
docker-compose exec backend env | grep MONGODB

# Test MongoDB connection
docker-compose exec backend python -c "from pymongo import MongoClient; print(MongoClient('$MONGODB_URL').server_info())"
```

### Issue: Frontend can't connect to backend

**Check network:**
```bash
docker network inspect civa_civa-network
```

**Solution:**
- Ensure VITE_API_URL is set correctly
- Check CORS_ORIGINS includes frontend URL
- Verify backend is healthy

### Issue: ChromaDB data lost

**Solution:**
```bash
# Check volume exists
docker volume ls | grep chroma

# Backup volume
docker run --rm -v civa_chroma_data:/data -v $(pwd):/backup alpine tar czf /backup/chroma_backup.tar.gz /data

# Restore volume
docker run --rm -v civa_chroma_data:/data -v $(pwd):/backup alpine tar xzf /backup/chroma_backup.tar.gz -C /
```

### Issue: Out of disk space

**Solution:**
```bash
# Check disk usage
docker system df

# Clean up
docker system prune -a --volumes

# Remove specific images
docker rmi $(docker images -f "dangling=true" -q)
```

### Issue: Container keeps restarting

**Check health:**
```bash
docker-compose ps
docker inspect civa-backend | grep -A 10 Health
```

**Solution:**
- Check health check endpoint
- Increase start_period in docker-compose.yml
- Review application logs

---

## 📈 Performance Optimization

### 1. Multi-stage Builds
Already implemented in Dockerfile for smaller images.

### 2. Layer Caching
```dockerfile
# Copy requirements first (better caching)
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
```

### 3. Resource Limits
```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

### 4. Volume Performance
```yaml
volumes:
  chroma_data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /path/to/fast/storage
```

---

## 🔄 Backup & Restore

### Backup ChromaDB Volume
```bash
docker run --rm \
  -v civa_chroma_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/chroma_backup_$(date +%Y%m%d).tar.gz /data
```

### Restore ChromaDB Volume
```bash
docker run --rm \
  -v civa_chroma_data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/chroma_backup_20240315.tar.gz -C /
```

### Backup MongoDB (if local)
```bash
docker-compose exec backend mongodump --uri="$MONGODB_URL" --out=/backup
```

---

## 📝 Environment-Specific Configs

### Development
```bash
docker-compose -f docker-compose.dev.yml up
```

### Staging
```bash
docker-compose -f docker-compose.staging.yml up
```

### Production
```bash
docker-compose -f docker-compose.yml up -d
```

---

## ✅ Deployment Checklist

- [ ] Environment variables configured
- [ ] MongoDB Atlas accessible
- [ ] OpenAI API key valid
- [ ] SECRET_KEY generated (32+ chars)
- [ ] CORS_ORIGINS includes frontend URL
- [ ] Docker and Docker Compose installed
- [ ] Ports 80 and 8000 available
- [ ] Sufficient disk space (5GB+)
- [ ] Health checks passing
- [ ] Logs show no errors
- [ ] Frontend accessible at http://localhost
- [ ] Backend API accessible at http://localhost:8000
- [ ] Can create account and sign in
- [ ] All 5 agents working
- [ ] Translation working
- [ ] Document upload working

---

## 🎉 Success!

Your CIVA platform is now running in Docker containers!

**Next steps:**
1. Test all features
2. Set up monitoring
3. Configure backups
4. Deploy to production
5. Set up CI/CD

---

## 📞 Support

For issues:
1. Check logs: `docker-compose logs`
2. Review troubleshooting section
3. Check Docker documentation
4. Verify environment variables

---

**Last Updated**: 2024
**Docker Version**: 24.0+
**Docker Compose Version**: 2.0+
