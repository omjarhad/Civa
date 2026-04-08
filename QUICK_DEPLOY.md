# ⚡ Quick Deploy Guide - CIVA Platform

**5-Minute Setup** for Vercel + Render deployment

---

## 🎯 Prerequisites Checklist

Before starting, have these ready:

- [ ] GitHub account with your code pushed
- [ ] OpenAI API key ([get one here](https://platform.openai.com/api-keys))
- [ ] MongoDB Atlas account ([sign up free](https://www.mongodb.com/cloud/atlas/register))

---

## 🚀 Step-by-Step Deployment

### 1️⃣ MongoDB Atlas Setup (3 minutes)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com) → Sign up/Login
2. **Create Cluster:**
   - Click **Build a Database** → Select **M0 FREE**
   - Provider: AWS, Region: Closest to you
   - Cluster Name: `civa-cluster` → **Create**
3. **Create Database User:**
   - Security → Database Access → **Add New Database User**
   - Username: `civa_admin`
   - Password: **Autogenerate** (save it!) → **Add User**
4. **Network Access:**
   - Security → Network Access → **Add IP Address**
   - **Allow Access from Anywhere** (0.0.0.0/0) → **Confirm**
5. **Get Connection String:**
   - Database → **Connect** → **Connect your application**
   - Copy: `mongodb+srv://civa_admin:<password>@civa-cluster.xxxxx.mongodb.net/`
   - Replace `<password>` with your actual password
   - **Save this!** You'll need it for Render

📖 **Detailed guide:** See [DATABASE_SETUP.md](./DATABASE_SETUP.md)

### 2️⃣ Supabase Setup (Optional - 2 minutes)

**Skip this if you only want MongoDB authentication**

1. Go to [Supabase](https://supabase.com) → Sign up/Login
2. **New Project:**
   - Name: `CIVA Production`
   - Database Password: Generate & save
   - Region: Closest to you → **Create**
3. **Get API Keys:**
   - Settings → API
   - Copy: `Project URL` and `anon public` key
   - **Save these!** You'll need them later

📖 **Detailed guide:** See [DATABASE_SETUP.md](./DATABASE_SETUP.md)

### 3️⃣ Deploy Backend to Render (3 minutes)

1. Go to [Render](https://dashboard.render.com) → Sign up/Login
2. **New +** → **Web Service**
3. **Connect GitHub** → Select your CIVA repository
4. **Configure:**
   ```
   Name: civa-backend
   Build Command: pip install -r backend/requirements.txt
   Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. **Add Environment Variables** (click Advanced):
   ```bash
   OPENAI_API_KEY=sk-your-openai-key-here
   MONGODB_URL=mongodb+srv://civa_admin:YOUR_PASSWORD@civa-cluster.xxxxx.mongodb.net/
   MONGODB_DB_NAME=civa_db
   SECRET_KEY=generate-a-random-32-character-secret-key-here
   CORS_ORIGINS=["http://localhost:8081"]
   SUPABASE_URL=https://xxxxx.supabase.co (if using Supabase)
   SUPABASE_SERVICE_KEY=your-service-key (if using Supabase)
   ```
6. Click **Create Web Service** (takes 5-10 min)
7. **Copy your backend URL:** `https://civa-backend.onrender.com`

### 4️⃣ Deploy Frontend to Vercel (2 minutes)

1. Go to [Vercel](https://vercel.com/new)
2. Import your GitHub repository
3. Configure:
   ```
   Framework: Vite
   Build Command: npm run build
   Output Directory: dist
   ```
4. Add Environment Variables:
   ```bash
   VITE_API_URL=https://civa-backend.onrender.com
   VITE_OPENAI_API_KEY=sk-your-key-here
   ```
5. Click **Deploy**
6. **Copy your frontend URL:** `https://your-app.vercel.app`

### 5️⃣ Update CORS (1 minute)

1. Go back to **Render** → **civa-backend** → **Environment**
2. Update `CORS_ORIGINS`:
   ```json
   ["https://your-app.vercel.app","https://your-app-*.vercel.app"]
   ```
3. Save (auto-redeploys)

---

## ✅ Test Your Deployment

1. Visit: `https://your-app.vercel.app`
2. Try signing up / signing in
3. Change language → Test translation
4. Send a chat message
5. Generate a document

---

## 🎉 Done!

Your CIVA platform is now live!

**Frontend:** `https://your-app.vercel.app`  
**Backend:** `https://civa-backend.onrender.com`

---

## 🐛 Quick Fixes

**Backend slow?** → First request takes 30-60s (cold start). Normal for free tier.

**CORS errors?** → Check CORS_ORIGINS includes your Vercel URL.

**Translation not working?** → First translation downloads 600MB model (2-3 min wait).

**MongoDB connection failed?** → Verify:
- Connection string has correct password
- Network Access allows 0.0.0.0/0
- Database user has read/write permissions

**Supabase errors?** → Check API keys are correct in environment variables.

---

## 📚 Full Documentation

For detailed setup, troubleshooting, and advanced configuration, see:
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Complete deployment guide

---

**Need help?** Check the full deployment guide or open an issue on GitHub.
