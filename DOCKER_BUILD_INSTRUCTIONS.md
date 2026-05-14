# 🐳 Docker Build Instructions - CIVA Platform

## ✅ Current Status

- ✅ Docker installed: v29.4.2
- ✅ Docker Compose installed: v5.1.3
- ✅ Environment file: Created
- ✅ Dockerfiles: Ready

---

## 🚀 Build Your Docker Images

### **Option 1: Automated Build & Run (Recommended)**

Simply run this command:

```bash
BUILD_AND_RUN.bat
```

This will:
1. ✅ Check Docker is running
2. ✅ Verify environment file
3. ✅ Build both images (backend + frontend)
4. ✅ Start all services
5. ✅ Show you the URLs

**Time**: 10-15 minutes (first time only)

---

### **Option 2: Manual Step-by-Step**

If you prefer manual control:

#### **Step 1: Build Images**
```bash
docker-compose --env-file .env.docker build
```

#### **Step 2: Start Services**
```bash
docker-compose --env-file .env.docker up -d
```

#### **Step 3: Check Status**
```bash
docker-compose ps
```

#### **Step 4: View Logs**
```bash
docker-compose logs -f
```

---

## 📦 What Gets Built

### Backend Image (`civa-backend`)
- **Base**: Python 3.11-slim
- **Size**: ~800MB
- **Includes**:
  - FastAPI
  - LangChain
  - OpenAI SDK
  - NLLB Translation Model
  - ChromaDB
  - MongoDB drivers
  - All Python dependencies

### Frontend Image (`civa-frontend`)
- **Base**: Node 18 (build) → Nginx Alpine (runtime)
- **Size**: ~25MB (optimized!)
- **Includes**:
  - React production build
  - Nginx web server
  - Optimized static assets

---

## ⏱️ Build Time Expectations

### First Build:
- **Backend**: 8-12 minutes
  - Downloading Python base image: 2-3 min
  - Installing packages: 5-8 min
  - Copying files: 1 min

- **Frontend**: 3-5 minutes
  - Downloading Node image: 1-2 min
  - Installing npm packages: 1-2 min
  - Building React app: 1 min
  - Creating Nginx image: 30 sec

**Total**: 10-15 minutes

### Subsequent Builds:
- **Backend**: 2-3 minutes (cached layers)
- **Frontend**: 1-2 minutes (cached layers)

---

## 🔍 Monitor Build Progress

### Watch Build Logs:
```bash
docker-compose --env-file .env.docker up --build
```

### Check Image Sizes:
```bash
docker images | findstr civa
```

Expected output:
```
civa-backend    latest    abc123    800MB
civa-frontend   latest    def456    25MB
```

---

## ✅ Verify Everything Works

### 1. Check Containers Running:
```bash
docker-compose ps
```

Expected output:
```
NAME              STATUS          PORTS
civa-backend      Up 30 seconds   0.0.0.0:8000->8000/tcp
civa-frontend     Up 30 seconds   0.0.0.0:80->80/tcp
```

### 2. Test Backend Health:
```bash
curl http://localhost:8000/health
```

Expected: `{"status":"healthy"}`

### 3. Test Frontend:
Open browser: http://localhost

Expected: CIVA landing page

### 4. Test API Docs:
Open browser: http://localhost:8000/docs

Expected: Swagger UI with all endpoints

---

## 🎯 Access Your Application

Once built and running:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost | Main application |
| **Backend API** | http://localhost:8000 | REST API |
| **API Docs** | http://localhost:8000/docs | Swagger UI |
| **ReDoc** | http://localhost:8000/redoc | Alternative docs |

---

## 🔧 Useful Commands

### View Logs:
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend

# Last 100 lines
docker-compose logs --tail=100
```

### Restart Services:
```bash
docker-compose restart
```

### Stop Services:
```bash
docker-compose down
```

### Rebuild Images:
```bash
# Rebuild everything
docker-compose build --no-cache

# Rebuild specific service
docker-compose build --no-cache backend
```

### Clean Up:
```bash
# Stop and remove containers
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Remove all unused Docker data
docker system prune -a
```

---

## 🐛 Troubleshooting

### Issue: Build is very slow

**Cause**: Slow internet connection downloading packages

**Solution**:
1. Be patient - first build takes time
2. Ensure stable internet connection
3. Consider using a VPN if downloads are blocked
4. Try building during off-peak hours

### Issue: "Port already in use"

**Error**: `Bind for 0.0.0.0:80 failed: port is already allocated`

**Solution**:
```bash
# Find what's using the port
netstat -ano | findstr :80

# Kill the process (replace PID)
taskkill /PID <PID> /F

# Or change port in docker-compose.yml
```

### Issue: "Cannot connect to Docker daemon"

**Solution**:
1. Start Docker Desktop
2. Wait for it to fully start (check system tray)
3. Try command again

### Issue: Build fails with "no space left"

**Solution**:
```bash
# Clean up Docker
docker system prune -a --volumes

# Check disk space
docker system df
```

### Issue: Backend container keeps restarting

**Solution**:
```bash
# Check logs
docker-compose logs backend

# Common causes:
# - MongoDB connection failed (check MONGODB_URL)
# - Missing environment variables
# - Port conflict
```

---

## 📊 Resource Usage

### Expected Resource Usage:

| Resource | Backend | Frontend | Total |
|----------|---------|----------|-------|
| **CPU** | 10-20% | 1-2% | 15-25% |
| **RAM** | 500MB-1GB | 50MB | 600MB-1.1GB |
| **Disk** | 800MB | 25MB | 825MB |

### Monitor Resources:
```bash
docker stats
```

---

## 🎉 Success Indicators

You'll know everything is working when:

1. ✅ Build completes without errors
2. ✅ `docker-compose ps` shows both containers "Up"
3. ✅ http://localhost shows CIVA landing page
4. ✅ http://localhost:8000/health returns `{"status":"healthy"}`
5. ✅ http://localhost:8000/docs shows API documentation
6. ✅ You can create an account and sign in
7. ✅ All 5 AI agents are accessible
8. ✅ Translation works (try changing language)

---

## 🚀 Next Steps After Build

1. **Test the Application**:
   - Create an account
   - Try each AI agent
   - Upload a document to Vault
   - Generate an ISO document
   - Take a quiz

2. **Push to Docker Hub** (Optional):
   ```bash
   # Tag images
   docker tag civa-backend:latest yourusername/civa-backend:latest
   docker tag civa-frontend:latest yourusername/civa-frontend:latest
   
   # Login
   docker login
   
   # Push
   docker push yourusername/civa-backend:latest
   docker push yourusername/civa-frontend:latest
   ```

3. **Deploy to Cloud**:
   - AWS ECS
   - Google Cloud Run
   - Azure Container Instances
   - DigitalOcean App Platform
   - Render

---

## 📝 Quick Reference

```bash
# Build and run
BUILD_AND_RUN.bat

# Or manually
docker-compose --env-file .env.docker up --build -d

# View logs
docker-compose logs -f

# Stop
docker-compose down

# Restart
docker-compose restart

# Rebuild
docker-compose build --no-cache

# Clean up
docker system prune -a
```

---

## 💡 Tips

1. **First build is slow** - Be patient, subsequent builds are much faster
2. **Use `--build` flag** - Ensures images are rebuilt with latest code
3. **Check logs** - Always check logs if something doesn't work
4. **Clean regularly** - Run `docker system prune` to free up space
5. **Monitor resources** - Use `docker stats` to check resource usage

---

## 🎯 Your Current Task

**Run this command now:**

```bash
BUILD_AND_RUN.bat
```

Then wait 10-15 minutes for the build to complete.

Once done, access:
- **Frontend**: http://localhost
- **Backend**: http://localhost:8000/docs

---

**Good luck! Your Docker images will be ready soon! 🚀**
