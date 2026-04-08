# ✅ Your Deployment Checklist - CIVA Platform

## Your MongoDB Atlas Connection
```
mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
```

✅ MongoDB Atlas is already set up!

---

## 🚀 Quick Deployment Steps

### Step 1: Verify MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Login to your account
3. Check these settings:

#### A. Database Name
- Go to **Browse Collections**
- Check if database `civa_db` exists
- If not, create it:
  - Click **"+ Create Database"**
  - Database name: `civa_db`
  - Collection name: `users`

#### B. IP Whitelist (IMPORTANT!)
- Go to **Network Access** (left sidebar)
- Check if `0.0.0.0/0` is whitelisted
- If not, add it:
  - Click **"Add IP Address"**
  - Click **"Allow Access from Anywhere"**
  - Or manually enter: `0.0.0.0/0`
  - Comment: "Allow Render deployment"
  - Click **"Confirm"**

✅ MongoDB is ready for deployment!

---

### Step 2: Deploy Backend on Render

#### A. Create Render Account
1. Go to [Render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repository

#### B. Create Web Service
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:

**Settings:**
```
Name: civa-backend
Region: Oregon (US West) or closest to you
Branch: main
Root Directory: backend
Runtime: Python 3
Build Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
Instance Type: Free
```

#### C. Add Environment Variables

Click **"Advanced"** → Add these environment variables:

```env
OPENAI_API_KEY=your-openai-api-key-here

OPENAI_MODEL=gpt-4o-mini

MONGODB_URL=mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0

MONGODB_DB_NAME=civa_db

SECRET_KEY=civa-secret-key-change-in-production-12345678-make-this-longer-and-random

ALGORITHM=HS256

ACCESS_TOKEN_EXPIRE_MINUTES=30

CORS_ORIGINS=["http://localhost:5173","http://localhost:8080","https://your-app.vercel.app"]
```

**⚠️ IMPORTANT**: 
- You'll update `CORS_ORIGINS` after Vercel deployment
- Consider generating a stronger `SECRET_KEY` for production

#### D. Deploy
1. Click **"Create Web Service"**
2. Wait 5-10 minutes
3. Check logs for "Application startup complete"
4. Your backend URL: `https://civa-backend.onrender.com` (or similar)

#### E. Test Backend
Open these URLs:
- Health check: `https://your-backend.onrender.com/health`
- API docs: `https://your-backend.onrender.com/docs`

✅ **Save your backend URL!** You'll need it for Vercel.

---

### Step 3: Deploy Frontend on Vercel

#### A. Create Vercel Account
1. Go to [Vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Authorize Vercel

#### B. Import Project
1. Click **"Add New..."** → **"Project"**
2. Import your GitHub repository
3. Configure:

**Settings:**
```
Framework Preset: Vite (auto-detected)
Root Directory: ./
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

#### C. Add Environment Variables

Add these:

```env
VITE_API_URL=https://your-backend.onrender.com

VITE_APP_URL=https://your-app.vercel.app
```

**Note**: Replace with your actual Render backend URL

#### D. Deploy
1. Click **"Deploy"**
2. Wait 2-3 minutes
3. You'll get a URL like: `https://civa-platform.vercel.app`

#### E. Update Environment Variables
1. Copy your Vercel URL
2. Go to **Settings** → **Environment Variables**
3. Update `VITE_APP_URL` with your actual Vercel URL
4. Click **"Save"**
5. Go to **Deployments** → **"Redeploy"**

✅ **Save your Vercel URL!**

---

### Step 4: Update Backend CORS

#### A. Update Render Environment Variables
1. Go to Render dashboard
2. Open your `civa-backend` service
3. Go to **"Environment"** tab
4. Edit `CORS_ORIGINS`:

```env
CORS_ORIGINS=["https://your-actual-vercel-url.vercel.app","http://localhost:5173","http://localhost:8080"]
```

Replace `your-actual-vercel-url.vercel.app` with your real Vercel URL

5. Click **"Save Changes"**
6. Wait for auto-redeploy (2-3 minutes)

✅ CORS configured!

---

### Step 5: Create Admin User

#### Option 1: Using Render Shell (Recommended)

1. Go to Render dashboard → Your backend service
2. Click **"Shell"** tab (top right)
3. Wait for shell to connect
4. Run:
```bash
python create_mongodb_admin.py
```
5. Follow the prompts:
   - Email: `admin@yourdomain.com`
   - Password: (create a strong password)
   - First name: `Admin`
   - Last name: `User`

#### Option 2: Using Local Machine

1. Update your local `backend/.env`:
```env
MONGODB_URL=mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=civa_db
```

2. Run locally:
```bash
cd backend
python create_mongodb_admin.py
```

✅ Admin user created!

---

## 🎉 Deployment Complete!

### Your Live URLs:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **API Docs**: `https://your-backend.onrender.com/docs`
- **Database**: MongoDB Atlas (already connected)

### Test Your App:
1. Open your Vercel URL
2. Try to sign up with a new account
3. Try to sign in with admin account
4. Test features

---

## 🔍 Troubleshooting

### If Backend Won't Start:

**Check Render Logs:**
1. Render Dashboard → Your service → **Logs** tab
2. Look for errors

**Common Issues:**
- Missing dependencies → Check `requirements.txt`
- MongoDB connection error → Verify IP whitelist in Atlas
- Port binding error → Make sure start command uses `$PORT`

### If Frontend Can't Connect to Backend:

**Check CORS:**
1. Open browser console (F12)
2. Look for CORS errors
3. Verify backend `CORS_ORIGINS` includes your Vercel URL
4. Format must be JSON array: `["https://url1.com"]`

**Check Backend URL:**
1. Verify `VITE_API_URL` in Vercel environment variables
2. Test backend health: `https://your-backend.onrender.com/health`
3. Should return: `{"status":"healthy"}`

### If Database Connection Fails:

**Check MongoDB Atlas:**
1. Network Access → Verify `0.0.0.0/0` is whitelisted
2. Database Access → Verify user exists
3. Connection string → Verify password is correct

**Test Connection:**
1. Go to Render Shell
2. Run:
```python
python -c "from pymongo import MongoClient; client = MongoClient('mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0'); print('Connected:', client.server_info())"
```

---

## 📊 Monitor Your App

### Render (Backend):
- Dashboard → Logs (real-time)
- Dashboard → Metrics (CPU, memory)

### Vercel (Frontend):
- Dashboard → Deployments → View logs
- Dashboard → Analytics (if enabled)

### MongoDB Atlas:
- Dashboard → Metrics
- Monitor connections, queries, storage

---

## 🔐 Security Recommendations

Before going fully live:

1. **Change SECRET_KEY** in Render:
   - Generate: `openssl rand -hex 32`
   - Or use: [RandomKeygen.com](https://randomkeygen.com)
   - Update in Render environment variables

2. **Review CORS Origins**:
   - Remove localhost URLs in production
   - Only include your Vercel URL

3. **MongoDB Security**:
   - Consider restricting IP whitelist (instead of 0.0.0.0/0)
   - Use strong database password
   - Enable backup in Atlas

4. **Environment Variables**:
   - Never commit `.env` files to Git
   - Keep API keys secure
   - Rotate keys periodically

---

## 💰 Free Tier Limits

**MongoDB Atlas (M0):**
- 512 MB storage
- Shared RAM
- ~1000 users capacity

**Render (Free):**
- 750 hours/month
- Spins down after 15 min inactivity
- 10-30 second cold start

**Vercel (Free):**
- 100 GB bandwidth/month
- Unlimited deployments
- Fast global CDN

---

## 🚀 Next Steps After Deployment

1. **Test all features**:
   - Sign up / Sign in
   - Document upload
   - Chat functionality
   - Translation features
   - Admin panel

2. **Create test users**:
   - Use Render shell: `python add_test_users.py`

3. **Monitor logs**:
   - Check for errors
   - Monitor performance
   - Watch for issues

4. **Optional - Custom Domain**:
   - Add custom domain in Vercel
   - Add custom domain in Render
   - Update environment variables

5. **Set up monitoring**:
   - Enable Vercel Analytics
   - Set up Render alerts
   - Monitor MongoDB metrics

---

## 📞 Quick Reference

### Your MongoDB Connection:
```
mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
```

### Render Start Command:
```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Required Environment Variables:

**Render (Backend):**
- `OPENAI_API_KEY` ✓ (you have it)
- `MONGODB_URL` ✓ (you have it)
- `MONGODB_DB_NAME` = `civa_db`
- `SECRET_KEY` = (generate strong key)
- `CORS_ORIGINS` = (update with Vercel URL)

**Vercel (Frontend):**
- `VITE_API_URL` = (your Render URL)
- `VITE_APP_URL` = (your Vercel URL)

---

## ✅ Final Checklist

- [ ] MongoDB Atlas IP whitelist set to `0.0.0.0/0`
- [ ] Database `civa_db` created in Atlas
- [ ] Render account created
- [ ] Backend deployed on Render
- [ ] All environment variables set on Render
- [ ] Backend health check passes (`/health`)
- [ ] Backend API docs accessible (`/docs`)
- [ ] Vercel account created
- [ ] Frontend deployed on Vercel
- [ ] Frontend environment variables set
- [ ] Backend CORS updated with Vercel URL
- [ ] Admin user created
- [ ] Can sign in successfully
- [ ] All features working

---

Good luck with your deployment! 🚀

If you encounter any issues, check the logs first:
1. Render logs for backend errors
2. Vercel logs for frontend errors  
3. Browser console for client errors
4. MongoDB Atlas metrics for database issues
