# 🚀 CIVA Platform Deployment Guide

Complete guide to deploy CIVA to Vercel (Frontend) + Render (Backend)

---

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ GitHub account
- ✅ Vercel account ([vercel.com](https://vercel.com))
- ✅ Render account ([render.com](https://render.com))
- ✅ MongoDB Atlas account ([mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas))
- ✅ OpenAI API key ([platform.openai.com](https://platform.openai.com))
- ✅ Your code pushed to GitHub repository

---

## 🗄️ Step 1: Setup MongoDB Atlas (Database)

### 1.1 Create Free Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **"Try Free"** or **"Sign In"**
3. Create a new project: **"CIVA-Production"**
4. Click **"Build a Database"**
5. Select **"M0 FREE"** tier
6. Choose a cloud provider and region (closest to your users)
7. Cluster Name: **"civa-cluster"**
8. Click **"Create"**

### 1.2 Configure Database Access

1. **Security > Database Access**
2. Click **"Add New Database User"**
3. Authentication Method: **Password**
4. Username: `civa_admin`
5. Password: Generate a secure password (save it!)
6. Database User Privileges: **"Read and write to any database"**
7. Click **"Add User"**

### 1.3 Configure Network Access

1. **Security > Network Access**
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - ⚠️ For production, restrict to Render's IP ranges
4. Click **"Confirm"**

### 1.4 Get Connection String

1. **Database > Connect**
2. Click **"Connect your application"**
3. Driver: **Python** / Version: **3.11 or later**
4. Copy the connection string:
   ```
   mongodb+srv://civa_admin:<password>@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. **Save this connection string** - you'll need it for Render

---

## 🔧 Step 2: Deploy Backend to Render

### 2.1 Create Web Service

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select your **CIVA repository**

### 2.2 Configure Service

Fill in the following settings:

```
Name: civa-backend
Region: Oregon (US West) or closest to you
Branch: main
Root Directory: (leave empty)
Runtime: Python 3
Build Command: pip install -r backend/requirements.txt
Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
Instance Type: Free
```

### 2.3 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables one by one:

```bash
# Python Version
PYTHON_VERSION=3.11.0

# OpenAI Configuration
OPENAI_API_KEY=sk-your-actual-openai-api-key
OPENAI_MODEL=gpt-4o-mini

# MongoDB Configuration (from Step 1.4)
MONGODB_URL=mongodb+srv://civa_admin:YOUR_PASSWORD@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=civa_db

# Security (generate a strong random string)
SECRET_KEY=your-super-secret-key-min-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Origins (will update after Vercel deployment)
CORS_ORIGINS=["http://localhost:8081","https://your-app.vercel.app"]

# Supabase (if using)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-supabase-service-key

# Optional: PostgreSQL (leave empty if not using)
DATABASE_URL=
```

### 2.4 Deploy

1. Click **"Create Web Service"**
2. Wait for deployment (5-10 minutes first time)
3. Once deployed, you'll see: **"Your service is live 🎉"**
4. Copy your backend URL: `https://civa-backend.onrender.com`

### 2.5 Test Backend

Visit: `https://civa-backend.onrender.com/health`

You should see:
```json
{"status": "healthy"}
```

---

## 🎨 Step 3: Deploy Frontend to Vercel

### 3.1 Import Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Select your **CIVA repository**

### 3.2 Configure Project

```
Framework Preset: Vite
Root Directory: ./
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

### 3.3 Add Environment Variables

Click **"Environment Variables"** and add:

```bash
# Backend API URL (from Step 2.4)
VITE_API_URL=https://civa-backend.onrender.com

# OpenAI API Key (same as backend)
VITE_OPENAI_API_KEY=sk-your-actual-openai-api-key

# Supabase (if using)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3.4 Deploy

1. Click **"Deploy"**
2. Wait for build (2-3 minutes)
3. Once deployed, you'll get your URL: `https://your-app.vercel.app`

---

## 🔄 Step 4: Update CORS Configuration

Now that you have your Vercel URL, update the backend CORS settings:

### 4.1 Update Render Environment Variables

1. Go to **Render Dashboard** → **civa-backend**
2. Click **"Environment"**
3. Find **CORS_ORIGINS** variable
4. Update to:
   ```json
   ["https://your-app.vercel.app","https://your-app-*.vercel.app","http://localhost:8081"]
   ```
5. Click **"Save Changes"**
6. Service will automatically redeploy

---

## ✅ Step 5: Verify Deployment

### 5.1 Test Frontend

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. You should see the CIVA landing page
3. Try changing language - UI should translate

### 5.2 Test Backend Connection

1. Try to sign in or create an account
2. Check browser console for errors
3. Test chat functionality
4. Try generating a document

### 5.3 Test Translation

1. Change language to Hindi, Spanish, etc.
2. Send a chat message
3. AI should respond in the selected language

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch" errors

**Solution:**
1. Check CORS_ORIGINS in Render includes your Vercel URL
2. Verify VITE_API_URL in Vercel points to Render backend
3. Check Render logs for errors

### Issue: Backend is slow (cold starts)

**Solution:**
- Render free tier sleeps after 15 min inactivity
- First request takes 30-60 seconds to wake up
- Use [UptimeRobot](https://uptimerobot.com) to ping every 14 minutes

### Issue: MongoDB connection failed

**Solution:**
1. Verify MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
2. Check connection string has correct password
3. Ensure database user has read/write permissions

### Issue: Translation not working

**Solution:**
1. Check backend logs in Render
2. NLLB model downloads on first use (~600MB)
3. May take 2-3 minutes on first translation request
4. Subsequent translations are cached and fast

### Issue: OpenAI API errors

**Solution:**
1. Verify API key is correct in both Vercel and Render
2. Check OpenAI account has credits
3. Ensure API key has proper permissions

---

## 📊 Monitoring & Logs

### View Backend Logs (Render)

1. Go to Render Dashboard → civa-backend
2. Click **"Logs"** tab
3. View real-time logs

### View Frontend Logs (Vercel)

1. Go to Vercel Dashboard → your project
2. Click **"Deployments"**
3. Click on a deployment → **"View Function Logs"**

### Monitor Uptime

Use [UptimeRobot](https://uptimerobot.com) (free):
1. Create monitor for: `https://civa-backend.onrender.com/health`
2. Check interval: 14 minutes
3. Get alerts if backend goes down

---

## 🔒 Security Best Practices

### 1. Environment Variables

- ✅ Never commit `.env` files to Git
- ✅ Use different API keys for production
- ✅ Rotate SECRET_KEY regularly
- ✅ Use strong, unique passwords

### 2. CORS Configuration

- ✅ Only allow your Vercel domain
- ✅ Remove localhost from production CORS
- ✅ Use specific domains, not wildcards

### 3. MongoDB Security

- ✅ Use strong database passwords
- ✅ Restrict IP access in production
- ✅ Enable MongoDB Atlas encryption
- ✅ Regular backups

### 4. API Keys

- ✅ Set OpenAI usage limits
- ✅ Monitor API usage
- ✅ Use separate keys for dev/prod
- ✅ Rotate keys if compromised

---

## 🚀 Deployment Checklist

Before going live, verify:

- [ ] MongoDB Atlas cluster created and accessible
- [ ] Backend deployed to Render successfully
- [ ] Frontend deployed to Vercel successfully
- [ ] CORS configured with correct Vercel URL
- [ ] All environment variables set correctly
- [ ] Health check endpoint responding
- [ ] User authentication working
- [ ] Chat functionality working
- [ ] Document generation working
- [ ] Translation working in multiple languages
- [ ] No console errors in browser
- [ ] Mobile responsive design working
- [ ] SSL certificates active (automatic)

---

## 📈 Scaling & Upgrades

### When to Upgrade Render (Backend)

**Free Tier Limitations:**
- 750 hours/month
- 512MB RAM
- Sleeps after 15 min inactivity
- Shared CPU

**Upgrade to Starter ($7/month) when:**
- Need 24/7 uptime (no cold starts)
- Translation model needs more RAM
- Handling more concurrent users
- Need faster response times

### When to Upgrade Vercel (Frontend)

**Free Tier Limitations:**
- 100GB bandwidth/month
- 100 deployments/day
- 6,000 build minutes/month

**Upgrade to Pro ($20/month) when:**
- Exceeding bandwidth limits
- Need team collaboration
- Want advanced analytics
- Need password protection

---

## 🔄 Continuous Deployment

### Automatic Deployments

Both Vercel and Render support automatic deployments:

**Vercel:**
- Automatically deploys on every push to `main` branch
- Preview deployments for pull requests
- Instant rollbacks available

**Render:**
- Automatically deploys on every push to `main` branch
- Manual deploy option available
- View deployment history

### Deployment Workflow

```
1. Make changes locally
2. Test locally (npm run dev + backend server)
3. Commit and push to GitHub
4. Vercel automatically builds and deploys frontend
5. Render automatically builds and deploys backend
6. Test production deployment
```

---

## 📞 Support & Resources

### Documentation

- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **MongoDB Atlas:** https://docs.atlas.mongodb.com
- **FastAPI:** https://fastapi.tiangolo.com

### Community

- **Vercel Discord:** https://vercel.com/discord
- **Render Community:** https://community.render.com

### Need Help?

If you encounter issues:
1. Check the troubleshooting section above
2. Review deployment logs
3. Verify all environment variables
4. Test locally first
5. Check service status pages

---

## 🎉 Success!

Your CIVA platform is now live and accessible worldwide!

**Frontend:** `https://your-app.vercel.app`
**Backend:** `https://civa-backend.onrender.com`

Share your deployment URL and start testing with users! 🚀

---

## 📝 Quick Reference

### Useful Commands

```bash
# Test backend locally
cd backend
uvicorn app.main:app --reload

# Test frontend locally
npm run dev

# Build frontend
npm run build

# Preview production build
npm run preview
```

### Important URLs

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Render Dashboard:** https://dashboard.render.com
- **MongoDB Atlas:** https://cloud.mongodb.com
- **OpenAI Platform:** https://platform.openai.com

---

**Last Updated:** 2024
**Version:** 1.0.0
