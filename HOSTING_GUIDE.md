# 🚀 Complete Hosting Guide - CIVA Platform

## Stack Overview
- **Database**: MongoDB Atlas (Free tier available)
- **Backend**: Render (Free tier available)
- **Frontend**: Vercel (Free tier available)

---

## 📋 Prerequisites

Before starting, have these ready:
- GitHub account (to connect Render and Vercel)
- Email for MongoDB Atlas account
- Your OpenAI API key

---

## Part 1: MongoDB Atlas Setup (Database)

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up with email or Google
3. Choose **FREE** tier (M0 Sandbox)

### Step 2: Create Cluster

1. After signup, click **"Build a Database"**
2. Choose **FREE** tier (M0)
3. Select cloud provider: **AWS** (recommended)
4. Select region: Choose closest to your users
   - US: `us-east-1` (N. Virginia)
   - Europe: `eu-west-1` (Ireland)
   - Asia: `ap-south-1` (Mumbai)
5. Cluster Name: `civa-cluster` (or any name)
6. Click **"Create"**

### Step 3: Create Database User

1. You'll see "Security Quickstart"
2. **Authentication Method**: Username and Password
3. **Username**: `civa_admin` (or your choice)
4. **Password**: Click "Autogenerate Secure Password" and **COPY IT**
   - Save this password securely!
5. Click **"Create User"**

### Step 4: Add IP Whitelist

1. **Where would you like to connect from?**: Choose "My Local Environment"
2. **IP Address**: Enter `0.0.0.0/0` (allows all IPs - needed for Render)
3. **Description**: "Allow all (for Render deployment)"
4. Click **"Add Entry"**
5. Click **"Finish and Close"**

### Step 5: Get Connection String

1. Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. **Driver**: Python, **Version**: 3.12 or later
4. Copy the connection string:
   ```
   mongodb+srv://civa_admin:<password>@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **IMPORTANT**: Replace `<password>` with your actual password from Step 3
6. **Save this connection string** - you'll need it for Render

### Step 6: Create Database

1. Go to **"Browse Collections"**
2. Click **"Add My Own Data"**
3. **Database name**: `civa_db`
4. **Collection name**: `users`
5. Click **"Create"**

✅ **MongoDB Atlas is ready!**

---

## Part 2: Render Setup (Backend)

### Step 1: Prepare Your Code

1. Make sure your code is pushed to GitHub
2. Ensure these files exist in your repo:
   - `backend/requirements.txt`
   - `backend/app/main.py`

### Step 2: Create Render Account

1. Go to [Render](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### Step 3: Create Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. If you don't see your repo, click **"Configure account"** and grant access

### Step 4: Configure Web Service

Fill in these settings:

**Basic Settings:**
- **Name**: `civa-backend` (or your choice)
- **Region**: Choose same as MongoDB (e.g., Oregon for us-west)
- **Branch**: `main` (or your default branch)
- **Root Directory**: `backend`
- **Runtime**: `Python 3`
- **Build Command**: 
  ```bash
  pip install -r requirements.txt
  ```
- **Start Command**:
  ```bash
  uvicorn app.main:app --host 0.0.0.0 --port $PORT
  ```

**Instance Type:**
- Choose **"Free"** (or paid if you need more resources)

### Step 5: Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these one by one:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini

# MongoDB Configuration (from Atlas Step 5)
MONGODB_URL=mongodb+srv://civa_admin:YOUR_PASSWORD@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=civa_db

# Security (generate a random secret key)
SECRET_KEY=your-super-secret-key-min-32-chars-random-string-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Origins (will update after Vercel deployment)
CORS_ORIGINS=["https://your-app.vercel.app","http://localhost:5173"]
```

**How to generate SECRET_KEY:**
- Go to [RandomKeygen](https://randomkeygen.com/)
- Copy a "Fort Knox Password" (256-bit key)
- Or use: `openssl rand -hex 32` in terminal

### Step 6: Deploy

1. Click **"Create Web Service"**
2. Wait 5-10 minutes for deployment
3. You'll see logs - wait for "Application startup complete"
4. Your backend URL will be: `https://civa-backend.onrender.com`

### Step 7: Test Backend

1. Open: `https://civa-backend.onrender.com/health`
2. Should see: `{"status":"healthy"}`
3. Open: `https://civa-backend.onrender.com/docs`
4. Should see API documentation

✅ **Backend is live!**

**Save your backend URL**: `https://civa-backend.onrender.com`

---

## Part 3: Vercel Setup (Frontend)

### Step 1: Create Vercel Account

1. Go to [Vercel](https://vercel.com)
2. Sign up with GitHub
3. Authorize Vercel

### Step 2: Import Project

1. Click **"Add New..."** → **"Project"**
2. Import your GitHub repository
3. If not visible, click **"Adjust GitHub App Permissions"**

### Step 3: Configure Project

**Framework Preset**: Vite (should auto-detect)

**Root Directory**: `./` (leave as root)

**Build Settings:**
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `dist` (auto-detected)
- **Install Command**: `npm install` (auto-detected)

### Step 4: Add Environment Variables

Click **"Environment Variables"** and add:

```env
# Backend API URL (from Render Step 6)
VITE_API_URL=https://civa-backend.onrender.com

# App URL (will be your Vercel URL)
VITE_APP_URL=https://your-app.vercel.app
```

**Note**: You'll update `VITE_APP_URL` after deployment

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes
3. You'll get a URL like: `https://your-app.vercel.app`

### Step 6: Update Environment Variables

1. Copy your Vercel URL: `https://your-app.vercel.app`
2. Go to **Settings** → **Environment Variables**
3. Edit `VITE_APP_URL` and set it to your Vercel URL
4. Click **"Save"**
5. Go to **Deployments** → Click **"..."** → **"Redeploy"**

✅ **Frontend is live!**

---

## Part 4: Update Backend CORS

### Step 1: Update Render Environment Variables

1. Go back to Render dashboard
2. Open your `civa-backend` service
3. Go to **"Environment"**
4. Edit `CORS_ORIGINS`:
   ```env
   CORS_ORIGINS=["https://your-app.vercel.app","http://localhost:5173","http://localhost:8080"]
   ```
   Replace `your-app.vercel.app` with your actual Vercel URL
5. Click **"Save Changes"**
6. Render will auto-redeploy (wait 2-3 minutes)

✅ **CORS configured!**

---

## Part 5: Create Admin User

### Option 1: Using Render Shell

1. Go to Render dashboard → Your backend service
2. Click **"Shell"** tab (top right)
3. Run:
   ```bash
   python create_mongodb_admin.py
   ```
4. Follow prompts to create admin user

### Option 2: Using Local Script

1. On your local machine, update `backend/.env`:
   ```env
   MONGODB_URL=mongodb+srv://civa_admin:YOUR_PASSWORD@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=civa_db
   ```
2. Run:
   ```bash
   cd backend
   python create_mongodb_admin.py
   ```

### Option 3: Using MongoDB Atlas UI

1. Go to MongoDB Atlas → Browse Collections
2. Select `civa_db` → `users`
3. Click **"Insert Document"**
4. Add this (replace values):
   ```json
   {
     "id": "admin_001",
     "email": "admin@yourdomain.com",
     "password_hash": "$2b$12$...",
     "role": "super_admin",
     "status": "active",
     "email_verified": true,
     "created_at": "2024-01-01T00:00:00Z",
     "metadata": {
       "first_name": "Admin",
       "last_name": "User"
     }
   }
   ```
   **Note**: For password_hash, use Option 1 or 2 to generate properly

✅ **Admin user created!**

---

## 🎉 Your App is Live!

### URLs:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://civa-backend.onrender.com`
- **API Docs**: `https://civa-backend.onrender.com/docs`
- **Database**: MongoDB Atlas dashboard

### Test Your Deployment:

1. Open your Vercel URL
2. Try to sign up / sign in
3. Check if features work
4. Monitor logs:
   - **Render**: Dashboard → Logs tab
   - **Vercel**: Dashboard → Deployments → View logs
   - **MongoDB**: Atlas → Metrics tab

---

## 🔧 Troubleshooting

### Backend Issues

**Problem**: Backend not starting
- Check Render logs for errors
- Verify all environment variables are set
- Check MongoDB connection string is correct

**Problem**: "Application startup failed"
- Check `requirements.txt` has all dependencies
- Verify Python version compatibility
- Check logs for missing packages

**Problem**: Database connection error
- Verify MongoDB Atlas IP whitelist has `0.0.0.0/0`
- Check MongoDB connection string format
- Ensure password doesn't have special characters (or URL encode them)

### Frontend Issues

**Problem**: "Failed to fetch" errors
- Check `VITE_API_URL` is correct
- Verify backend CORS includes your Vercel URL
- Check backend is running (visit `/health` endpoint)

**Problem**: Environment variables not working
- Vercel requires `VITE_` prefix for client-side variables
- Redeploy after changing environment variables
- Clear browser cache

### CORS Issues

**Problem**: "CORS policy" errors in browser console
- Update backend `CORS_ORIGINS` to include your Vercel URL
- Format must be JSON array: `["https://url1.com","https://url2.com"]`
- Wait for Render to redeploy after changes

---

## 💰 Cost Breakdown

### Free Tier Limits:

**MongoDB Atlas (Free M0):**
- 512 MB storage
- Shared RAM
- Good for ~1000 users

**Render (Free):**
- 750 hours/month
- Spins down after 15 min inactivity
- Slow cold starts (10-30 seconds)

**Vercel (Free):**
- 100 GB bandwidth/month
- Unlimited deployments
- Fast global CDN

### When to Upgrade:

**MongoDB Atlas** ($9/month for M2):
- More than 1000 users
- Need more storage
- Need better performance

**Render** ($7/month for Starter):
- Need 24/7 uptime
- No cold starts
- More RAM/CPU

**Vercel** (Free is usually enough):
- Only upgrade if you exceed bandwidth

---

## 🔐 Security Checklist

Before going live:

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Use strong MongoDB password
- [ ] Don't commit `.env` files to Git
- [ ] Enable MongoDB Atlas backup (in Atlas settings)
- [ ] Set up monitoring/alerts in Render
- [ ] Add custom domain (optional)
- [ ] Enable HTTPS (automatic on Render/Vercel)
- [ ] Review CORS origins (remove localhost in production)

---

## 🚀 Optional: Custom Domain

### For Frontend (Vercel):
1. Vercel Dashboard → Your project → Settings → Domains
2. Add your domain (e.g., `app.yourdomain.com`)
3. Follow DNS instructions
4. Update `VITE_APP_URL` environment variable
5. Update backend `CORS_ORIGINS`

### For Backend (Render):
1. Render Dashboard → Your service → Settings → Custom Domain
2. Add your domain (e.g., `api.yourdomain.com`)
3. Follow DNS instructions
4. Update frontend `VITE_API_URL`

---

## 📊 Monitoring

### Render Logs:
- Dashboard → Your service → Logs
- Real-time logs
- Filter by error/warning

### Vercel Logs:
- Dashboard → Deployments → Click deployment → View logs
- Function logs
- Build logs

### MongoDB Atlas:
- Dashboard → Metrics
- Monitor connections
- Query performance
- Storage usage

---

## 🔄 Updating Your App

### Update Backend:
1. Push code to GitHub
2. Render auto-deploys (if enabled)
3. Or manually: Render Dashboard → Manual Deploy

### Update Frontend:
1. Push code to GitHub
2. Vercel auto-deploys
3. Or manually: Vercel Dashboard → Redeploy

### Update Environment Variables:
1. Update in Render/Vercel dashboard
2. Manually redeploy
3. Changes take effect immediately

---

## 📞 Need Help?

### Check Logs First:
1. Render logs for backend errors
2. Vercel logs for frontend errors
3. Browser console for client errors
4. MongoDB Atlas metrics for database issues

### Common Issues:
- Cold starts on Render free tier (10-30 sec delay)
- CORS errors → Update backend CORS_ORIGINS
- Database connection → Check MongoDB Atlas IP whitelist
- Environment variables → Redeploy after changes

---

## ✅ Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Database user created with password
- [ ] IP whitelist set to `0.0.0.0/0`
- [ ] Connection string copied
- [ ] Render account created
- [ ] Backend deployed on Render
- [ ] All environment variables set on Render
- [ ] Backend health check passes
- [ ] Vercel account created
- [ ] Frontend deployed on Vercel
- [ ] Frontend environment variables set
- [ ] Backend CORS updated with Vercel URL
- [ ] Admin user created
- [ ] Can sign in successfully
- [ ] All features tested

---

## 🎯 Quick Reference

### MongoDB Connection String Format:
```
mongodb+srv://USERNAME:PASSWORD@CLUSTER.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Render Start Command:
```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Required Environment Variables:

**Backend (Render):**
- `OPENAI_API_KEY`
- `MONGODB_URL`
- `MONGODB_DB_NAME`
- `SECRET_KEY`
- `CORS_ORIGINS`

**Frontend (Vercel):**
- `VITE_API_URL`
- `VITE_APP_URL`

---

Good luck with your deployment! 🚀
