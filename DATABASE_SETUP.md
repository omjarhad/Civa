# 🗄️ Database Setup Guide - CIVA Platform

Complete guide for setting up MongoDB Atlas and Supabase for production deployment.

---

## 📊 Database Architecture

CIVA uses a **dual-database architecture**:

1. **MongoDB** - Primary database for:
   - User accounts and authentication
   - Document storage and metadata
   - Chat history and sessions
   - Audit checklists and questionnaires
   - Application data

2. **Supabase (PostgreSQL)** - Secondary/Optional for:
   - User authentication (alternative to MongoDB)
   - Real-time features
   - File storage
   - Row-level security

---

## 🍃 MongoDB Atlas Setup (Required)

### Step 1: Create Free Cluster

1. **Sign up** at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. **Create Organization:**
   - Name: `CIVA Production`
   - Click **Next** → **Create Organization**

3. **Create Project:**
   - Name: `CIVA-App`
   - Click **Next** → **Create Project**

4. **Build Database:**
   - Click **Build a Database**
   - Select **M0 FREE** tier (512MB storage)
   - Cloud Provider: **AWS** (recommended)
   - Region: Choose closest to your users:
     - US: `us-east-1` (Virginia)
     - Europe: `eu-west-1` (Ireland)
     - Asia: `ap-southeast-1` (Singapore)
   - Cluster Name: `civa-cluster`
   - Click **Create**

### Step 2: Database Access (Create User)

1. **Security → Database Access**
2. Click **Add New Database User**
3. **Authentication Method:** Password
4. **Username:** `civa_admin`
5. **Password:** Click **Autogenerate Secure Password**
   - ⚠️ **SAVE THIS PASSWORD!** You'll need it later
   - Example: `xK9mP2nQ7vL4wR8t`
6. **Database User Privileges:** 
   - Select **Built-in Role:** `Read and write to any database`
7. **Temporary User:** Leave unchecked
8. Click **Add User**

### Step 3: Network Access (Allow Connections)

1. **Security → Network Access**
2. Click **Add IP Address**
3. **For Testing/Development:**
   - Click **Allow Access from Anywhere**
   - IP Address: `0.0.0.0/0`
   - Comment: `Allow all (development)`
   - Click **Confirm**

4. **For Production (Recommended):**
   - Get Render's IP ranges from [Render Docs](https://render.com/docs/static-outbound-ip-addresses)
   - Add each IP individually
   - Or use `0.0.0.0/0` with strong authentication

### Step 4: Get Connection String

1. **Database → Connect**
2. Click **Connect your application**
3. **Driver:** Python
4. **Version:** 3.11 or later
5. **Copy the connection string:**
   ```
   mongodb+srv://civa_admin:<password>@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

6. **Replace `<password>`** with your actual password from Step 2:
   ```
   mongodb+srv://civa_admin:xK9mP2nQ7vL4wR8t@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

7. **Save this connection string** - you'll add it to Render environment variables

### Step 5: Create Database and Collections

MongoDB will automatically create the database and collections when your app first runs, but you can pre-create them:

1. **Database → Browse Collections**
2. Click **Add My Own Data**
3. **Database name:** `civa_db`
4. **Collection name:** `users`
5. Click **Create**

**Collections that will be auto-created:**
- `users` - User accounts
- `documents` - Generated documents
- `chat_sessions` - Chat history
- `audit_questionnaires` - Audit checklists
- `subscriptions` - User subscriptions

### Step 6: Enable Monitoring (Optional)

1. **Monitoring → Metrics**
2. Enable **Real-time Performance Panel**
3. Set up **Alerts** for:
   - High connection count
   - Low storage space
   - Query performance issues

---

## 🔷 Supabase Setup (Optional)

Supabase is optional but recommended for enhanced authentication and real-time features.

### Step 1: Create Project

1. **Sign up** at [Supabase](https://supabase.com)
2. Click **New Project**
3. **Organization:** Create new or select existing
4. **Project Settings:**
   - Name: `CIVA Production`
   - Database Password: Generate strong password (save it!)
   - Region: Choose closest to your users
   - Pricing Plan: **Free** (500MB database, 50MB file storage)
5. Click **Create new project**
6. Wait 2-3 minutes for setup

### Step 2: Get API Keys

1. **Settings → API**
2. **Copy these values:**
   ```
   Project URL: https://xxxxxxxxxxxxx.supabase.co
   anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. **Save these for environment variables:**
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_KEY` = service_role key (backend)
   - `VITE_SUPABASE_URL` = Project URL (frontend)
   - `VITE_SUPABASE_ANON_KEY` = anon public key (frontend)

### Step 3: Configure Authentication

1. **Authentication → Providers**
2. **Enable Email provider:**
   - Toggle **Enable Email provider** ON
   - **Confirm email:** Optional (disable for testing)
   - **Secure email change:** Recommended ON
   - Click **Save**

3. **Optional: Enable OAuth providers:**
   - Google, GitHub, etc.
   - Follow provider-specific setup

### Step 4: Database Schema (Optional)

If using Supabase for additional features:

1. **Database → SQL Editor**
2. **Create tables:**

```sql
-- Users table (if not using MongoDB for auth)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  role TEXT DEFAULT 'user',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policy for users to read their own data
CREATE POLICY "Users can read own data"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);
```

### Step 5: Storage Buckets (Optional)

For file uploads:

1. **Storage → Create bucket**
2. **Name:** `documents`
3. **Public:** No (private)
4. **File size limit:** 50MB
5. Click **Create bucket**

---

## 🔗 Environment Variables Configuration

### Backend (Render)

Add these to Render Dashboard → Environment:

```bash
# MongoDB (Required)
MONGODB_URL=mongodb+srv://civa_admin:YOUR_PASSWORD@civa-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=civa_db

# Supabase (Optional)
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Security
SECRET_KEY=your-super-secret-key-min-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend (Vercel)

Add these to Vercel Dashboard → Settings → Environment Variables:

```bash
# API
VITE_API_URL=https://your-backend.onrender.com

# Supabase (Optional)
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🧪 Test Database Connections

### Test MongoDB Connection

1. **Using MongoDB Compass:**
   - Download [MongoDB Compass](https://www.mongodb.com/products/compass)
   - Paste your connection string
   - Click **Connect**
   - You should see `civa_db` database

2. **Using Python:**
   ```python
   from pymongo import MongoClient
   
   client = MongoClient("your-connection-string")
   db = client.civa_db
   print(db.list_collection_names())
   ```

### Test Supabase Connection

1. **Using Supabase Dashboard:**
   - Go to **Database → Tables**
   - You should see your tables

2. **Using Python:**
   ```python
   from supabase import create_client
   
   supabase = create_client(
       "your-supabase-url",
       "your-service-key"
   )
   response = supabase.table('users').select("*").execute()
   print(response)
   ```

---

## 🔒 Security Best Practices

### MongoDB Security

1. **Strong Passwords:**
   - Use 20+ character passwords
   - Mix uppercase, lowercase, numbers, symbols
   - Never use dictionary words

2. **IP Whitelisting:**
   - In production, restrict to Render IPs only
   - Never use `0.0.0.0/0` in production

3. **User Permissions:**
   - Use least privilege principle
   - Create separate users for different services
   - Rotate passwords regularly

4. **Connection String Security:**
   - Never commit to Git
   - Use environment variables only
   - Rotate if exposed

5. **Enable Encryption:**
   - MongoDB Atlas encrypts data at rest by default
   - Enable TLS/SSL for connections (default)

### Supabase Security

1. **API Keys:**
   - Never expose `service_role` key in frontend
   - Only use `anon` key in frontend
   - Rotate keys if compromised

2. **Row Level Security (RLS):**
   - Always enable RLS on tables
   - Create specific policies for each table
   - Test policies thoroughly

3. **Authentication:**
   - Enable email confirmation in production
   - Use strong password requirements
   - Enable MFA for admin accounts

---

## 📊 Database Monitoring

### MongoDB Atlas Monitoring

1. **Metrics to Watch:**
   - Connection count (max 500 on free tier)
   - Storage usage (max 512MB on free tier)
   - Query performance
   - Network traffic

2. **Set Up Alerts:**
   - **Monitoring → Alerts**
   - Create alerts for:
     - Storage > 80% full
     - Connections > 400
     - Query execution time > 1000ms

3. **Performance Advisor:**
   - **Performance → Performance Advisor**
   - Review index recommendations
   - Optimize slow queries

### Supabase Monitoring

1. **Database Health:**
   - **Reports → Database**
   - Monitor query performance
   - Check connection pool usage

2. **API Usage:**
   - **Reports → API**
   - Track request volume
   - Monitor error rates

---

## 🔄 Backup Strategy

### MongoDB Atlas Backups

**Free Tier:**
- No automatic backups on M0 free tier
- Manual export recommended

**Manual Backup:**
```bash
# Export entire database
mongodump --uri="your-connection-string" --out=./backup

# Export specific collection
mongodump --uri="your-connection-string" --collection=users --out=./backup
```

**Upgrade for Automatic Backups:**
- M2 tier ($9/month) includes:
  - Continuous backups
  - Point-in-time recovery
  - Automated snapshots

### Supabase Backups

**Free Tier:**
- Daily backups (7-day retention)
- Automatic backups included

**Manual Backup:**
```bash
# Using pg_dump
pg_dump "postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres" > backup.sql
```

---

## 📈 Scaling Considerations

### When to Upgrade MongoDB

**Free Tier Limits (M0):**
- 512MB storage
- Shared RAM
- 500 max connections
- No backups

**Upgrade to M2 ($9/month) when:**
- Storage > 400MB
- Need automatic backups
- Require better performance
- Need more connections

**Upgrade to M5 ($25/month) when:**
- Storage > 2GB
- High traffic application
- Need dedicated resources
- Require advanced monitoring

### When to Upgrade Supabase

**Free Tier Limits:**
- 500MB database
- 1GB bandwidth/month
- 50MB file storage
- 50,000 monthly active users

**Upgrade to Pro ($25/month) when:**
- Database > 400MB
- Bandwidth > 800MB/month
- Need more file storage
- Require daily backups with longer retention

---

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Error: "Authentication failed"**
- Check username and password in connection string
- Verify user exists in Database Access
- Ensure user has correct permissions

**Error: "Connection timeout"**
- Check Network Access whitelist
- Verify IP address is allowed
- Check firewall settings

**Error: "Too many connections"**
- Free tier limit: 500 connections
- Close unused connections
- Implement connection pooling

### Supabase Connection Issues

**Error: "Invalid API key"**
- Verify API key is correct
- Check if using correct key (anon vs service_role)
- Regenerate keys if needed

**Error: "Row Level Security policy violation"**
- Check RLS policies on table
- Verify user authentication
- Review policy conditions

---

## ✅ Database Setup Checklist

Before deploying, verify:

### MongoDB
- [ ] Cluster created and running
- [ ] Database user created with strong password
- [ ] Network access configured (IP whitelist)
- [ ] Connection string tested and working
- [ ] Connection string added to Render environment variables
- [ ] Database name set to `civa_db`

### Supabase (if using)
- [ ] Project created
- [ ] API keys copied and saved
- [ ] Authentication providers enabled
- [ ] Database schema created (if needed)
- [ ] Storage buckets created (if needed)
- [ ] API keys added to environment variables
- [ ] Row Level Security policies configured

### Security
- [ ] Strong passwords used everywhere
- [ ] No credentials committed to Git
- [ ] Environment variables properly set
- [ ] IP whitelisting configured for production
- [ ] SSL/TLS enabled (default)

---

## 📞 Support Resources

### MongoDB Atlas
- **Documentation:** https://docs.atlas.mongodb.com
- **Community:** https://community.mongodb.com
- **Support:** https://support.mongodb.com

### Supabase
- **Documentation:** https://supabase.com/docs
- **Discord:** https://discord.supabase.com
- **GitHub:** https://github.com/supabase/supabase

---

## 🎉 Next Steps

After completing database setup:

1. ✅ Add connection strings to Render environment variables
2. ✅ Add API keys to Vercel environment variables
3. ✅ Deploy backend to Render
4. ✅ Deploy frontend to Vercel
5. ✅ Test database connections in production
6. ✅ Create first user account
7. ✅ Monitor database usage

---

**Database setup complete!** Your CIVA platform now has a robust, scalable database infrastructure. 🚀
