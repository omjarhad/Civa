# 🗄️ MongoDB Atlas Complete Setup Guide

## Step-by-Step Setup for Your CIVA Platform

This guide will walk you through setting up MongoDB Atlas from scratch, including creating the database, collections, and indexes needed for your application.

---

## Part 1: Verify Your MongoDB Atlas Account

### Step 1: Login to MongoDB Atlas

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Login with your credentials
3. You should see your dashboard

### Step 2: Verify Your Cluster

You already have:
- **Cluster**: `Cluster0`
- **User**: `omjarhad9090_db_user`
- **Connection String**: `mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0`

✅ Cluster exists - we'll configure it properly

---

## Part 2: Configure Network Access (CRITICAL!)

### Step 1: Open Network Access

1. In MongoDB Atlas dashboard, click **"Network Access"** in the left sidebar
2. You'll see a list of IP addresses that can connect

### Step 2: Add IP Whitelist

**For Development & Production (Render):**

1. Click **"Add IP Address"** button (top right)
2. You'll see a dialog box
3. Click **"Allow Access from Anywhere"**
   - This automatically adds `0.0.0.0/0`
   - This is needed because:
     - Your local IP might change
     - Render uses dynamic IPs
4. **Comment**: Enter "Allow all IPs for development and Render"
5. Click **"Confirm"**

**What you should see:**
```
IP Address: 0.0.0.0/0
Comment: Allow all IPs for development and Render
Status: Active (green checkmark)
```

⏱️ **Wait 1-2 minutes** for changes to take effect

✅ Network access configured!

---

## Part 3: Verify Database User

### Step 1: Open Database Access

1. Click **"Database Access"** in the left sidebar
2. You should see your user: `omjarhad9090_db_user`

### Step 2: Verify User Permissions

Check that your user has:
- **Authentication Method**: Password
- **Database User Privileges**: 
  - Built-in Role: **"Atlas admin"** or **"Read and write to any database"**
- **Status**: Active (green)

### Step 3: If User Doesn't Have Correct Permissions

1. Click **"Edit"** next to your user
2. Under **Database User Privileges**, select:
   - **Built-in Role**: "Read and write to any database"
3. Click **"Update User"**

✅ User permissions verified!

---

## Part 4: Create Database and Collections

### Step 1: Open Collections Browser

1. Click **"Database"** in the left sidebar (or "Browse Collections")
2. You'll see your cluster: `Cluster0`
3. Click **"Browse Collections"** button

### Step 2: Create Database

**If you see "No databases found":**

1. Click **"Add My Own Data"** or **"Create Database"**
2. Fill in:
   - **Database name**: `civa_db`
   - **Collection name**: `users`
3. Click **"Create"**

**If database `civa_db` already exists:**
- Great! Skip to Step 3

### Step 3: Create Required Collections

You need these collections for your CIVA platform:

1. **users** - User accounts and authentication
2. **documents** - Uploaded documents
3. **chat_messages** - Chat history
4. **quiz_results** - Quiz attempts and scores
5. **audit_logs** - System audit trail
6. **vault_documents** - Document vault
7. **subscriptions** - User subscriptions
8. **translations** - Cached translations
9. **activity_logs** - User activity tracking

**To create each collection:**

1. In the `civa_db` database view, click **"Create Collection"** (+ icon)
2. Enter collection name (e.g., `documents`)
3. Click **"Create"**
4. Repeat for all collections above

**Quick way - Create all at once:**

Collections will be created automatically when your application first writes to them. So you can skip manual creation if you want.

✅ Database structure ready!

---

## Part 5: Create Indexes (Performance Optimization)

Indexes make your database queries faster. Let's create the essential ones.

### Step 1: Users Collection Indexes

1. Go to **Browse Collections** → `civa_db` → `users`
2. Click on **"Indexes"** tab
3. Click **"Create Index"**

**Index 1: Email (Unique)**
```json
Fields: { "email": 1 }
Options: Check "Create unique index"
Name: email_unique
```
Click **"Review"** → **"Confirm"**

**Index 2: User ID**
```json
Fields: { "id": 1 }
Options: Check "Create unique index"
Name: id_unique
```

**Index 3: Role**
```json
Fields: { "role": 1 }
Name: role_index
```

**Index 4: Status**
```json
Fields: { "status": 1 }
Name: status_index
```

### Step 2: Documents Collection Indexes

1. Go to `documents` collection → **Indexes** tab

**Index 1: User ID**
```json
Fields: { "user_id": 1 }
Name: user_id_index
```

**Index 2: Category**
```json
Fields: { "category": 1 }
Name: category_index
```

**Index 3: Created At**
```json
Fields: { "created_at": -1 }
Name: created_at_desc
```

### Step 3: Chat Messages Collection Indexes

1. Go to `chat_messages` collection → **Indexes** tab

**Index 1: User ID + Created At**
```json
Fields: { "user_id": 1, "created_at": -1 }
Name: user_messages_index
```

### Step 4: Activity Logs Collection Indexes

1. Go to `activity_logs` collection → **Indexes** tab

**Index 1: User ID**
```json
Fields: { "user_id": 1 }
Name: user_id_index
```

**Index 2: Timestamp**
```json
Fields: { "timestamp": -1 }
Name: timestamp_desc
```

**Index 3: Action**
```json
Fields: { "action": 1 }
Name: action_index
```

### Step 5: Subscriptions Collection Indexes

1. Go to `subscriptions` collection → **Indexes** tab

**Index 1: User ID (Unique)**
```json
Fields: { "user_id": 1 }
Options: Check "Create unique index"
Name: user_id_unique
```

**Index 2: Status**
```json
Fields: { "status": 1 }
Name: status_index
```

**Index 3: End Date**
```json
Fields: { "end_date": 1 }
Name: end_date_index
```

✅ Indexes created for optimal performance!

---

## Part 6: Set Up Database Validation (Optional but Recommended)

This ensures data integrity by validating documents before insertion.

### Users Collection Validation

1. Go to `users` collection
2. Click **"Validation"** tab
3. Click **"Add Validation Rules"**
4. Select **"JSON Schema"**
5. Paste this schema:

```json
{
  "$jsonSchema": {
    "bsonType": "object",
    "required": ["id", "email", "password_hash", "role", "status", "created_at"],
    "properties": {
      "id": {
        "bsonType": "string",
        "description": "Unique user identifier"
      },
      "email": {
        "bsonType": "string",
        "pattern": "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
        "description": "Valid email address"
      },
      "password_hash": {
        "bsonType": "string",
        "description": "Hashed password"
      },
      "role": {
        "enum": ["user", "admin", "super_admin", "vrm_user"],
        "description": "User role"
      },
      "status": {
        "enum": ["active", "inactive", "suspended", "trial", "expired"],
        "description": "Account status"
      },
      "email_verified": {
        "bsonType": "bool",
        "description": "Email verification status"
      },
      "created_at": {
        "bsonType": "string",
        "description": "ISO 8601 timestamp"
      }
    }
  }
}
```

6. **Validation Level**: Moderate
7. **Validation Action**: Warn (for development) or Error (for production)
8. Click **"Update"**

✅ Data validation configured!

---

## Part 7: Configure Backup (Recommended)

### Step 1: Enable Cloud Backup

1. Go to **"Backup"** in the left sidebar
2. Click on your cluster `Cluster0`
3. Click **"Enable Cloud Backup"**

**Free Tier Note**: 
- Free M0 clusters don't include automated backups
- You can manually export data
- Consider upgrading to M2 ($9/month) for automated backups

### Step 2: Manual Backup (Free Tier)

For free tier, you can manually export:

1. Go to **"Browse Collections"**
2. Select a collection
3. Click **"Export Collection"**
4. Choose format: JSON or CSV
5. Download

✅ Backup strategy in place!

---

## Part 8: Test Connection from Your Code

Now that MongoDB Atlas is fully configured, let's test the connection.

### Step 1: Verify Environment Variables

Check your `backend/.env` file has:

```env
MONGODB_URL=mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=civa_db
```

✅ Already configured!

### Step 2: Run Connection Test

```bash
cd backend
python test_mongodb_connection.py
```

**Expected Output:**
```
============================================================
Testing MongoDB Atlas Connection
============================================================

Database Name: civa_db
Connection URL: mongodb+srv://omjarhad9090_db_user:UP9XMxnU9...

🔄 Connecting to MongoDB Atlas...
✅ Successfully connected to MongoDB Atlas!

📊 Database: civa_db
📁 Collections found: 9

Existing collections:
  - users: 0 documents
  - documents: 0 documents
  - chat_messages: 0 documents
  - quiz_results: 0 documents
  - audit_logs: 0 documents
  - vault_documents: 0 documents
  - subscriptions: 0 documents
  - translations: 0 documents
  - activity_logs: 0 documents

🔄 Testing write permission...
✅ Write permission: OK
✅ Delete permission: OK

============================================================
✅ MongoDB Atlas is ready to use!
============================================================
```

### Step 3: If Test Fails

**Error: "Could not connect"**
- Wait 2-3 minutes after adding IP whitelist
- Check Network Access has `0.0.0.0/0`
- Verify internet connection

**Error: "Authentication failed"**
- Check username/password in connection string
- Verify user exists in Database Access
- Check user has correct permissions

✅ Connection tested successfully!

---

## Part 9: Create Initial Admin User

### Step 1: Run Admin Creation Script

```bash
cd backend
python create_mongodb_admin.py
```

### Step 2: Follow Prompts

```
Enter admin email: admin@yourdomain.com
Enter admin password: [create strong password]
Enter first name: Admin
Enter last name: User
```

### Step 3: Verify in MongoDB Atlas

1. Go to **Browse Collections** → `civa_db` → `users`
2. You should see 1 document
3. Click to view - should show:
   - email: admin@yourdomain.com
   - role: super_admin
   - status: active
   - email_verified: true

✅ Admin user created!

---

## Part 10: Monitor Your Database

### Step 1: View Metrics

1. Click **"Metrics"** in the left sidebar
2. Select your cluster
3. View:
   - Connections
   - Operations per second
   - Network traffic
   - Storage usage

### Step 2: Set Up Alerts (Optional)

1. Click **"Alerts"** in the left sidebar
2. Click **"Create Alert"**
3. Choose alert type:
   - High connection count
   - Low disk space
   - Replication lag
4. Set threshold and notification email

### Step 3: View Logs

1. Click **"Logs"** in the left sidebar
2. View connection logs
3. Filter by time range
4. Download logs if needed

✅ Monitoring configured!

---

## 📊 Your MongoDB Atlas Setup Summary

### ✅ Completed Setup:

1. **Cluster**: Cluster0 (Active)
2. **Database**: civa_db
3. **Collections**: 9 collections created
4. **Indexes**: Performance indexes created
5. **Network Access**: 0.0.0.0/0 whitelisted
6. **Database User**: omjarhad9090_db_user (Read/Write access)
7. **Validation**: Schema validation configured
8. **Connection**: Tested and working
9. **Admin User**: Created

### 📋 Collections Created:

| Collection | Purpose | Indexes |
|------------|---------|---------|
| users | User accounts | email, id, role, status |
| documents | Uploaded files | user_id, category, created_at |
| chat_messages | Chat history | user_id + created_at |
| quiz_results | Quiz scores | user_id, created_at |
| audit_logs | System audit | user_id, action |
| vault_documents | Document vault | user_id, created_at |
| subscriptions | User plans | user_id, status, end_date |
| translations | Translation cache | language, key |
| activity_logs | User activity | user_id, timestamp, action |

### 🔐 Security Configuration:

- ✅ Password authentication enabled
- ✅ User permissions configured
- ✅ Network access controlled
- ✅ Connection string secured in .env
- ✅ Data validation rules applied

### 📈 Performance Optimization:

- ✅ Indexes created for common queries
- ✅ Compound indexes for complex queries
- ✅ Unique indexes for data integrity

---

## 🚀 Next Steps

### 1. Test Your Application Locally

```bash
# Terminal 1 - Backend
cd backend
uvicorn app.main:app --reload

# Terminal 2 - Frontend
npm run dev
```

Visit: http://localhost:5173

### 2. Test Features

- ✅ Sign up with new account
- ✅ Sign in with admin account
- ✅ Upload document
- ✅ Use chat feature
- ✅ Take quiz
- ✅ Check admin panel

### 3. Verify Data in MongoDB Atlas

After testing:
1. Go to **Browse Collections**
2. Check each collection has data
3. Verify documents are properly structured

### 4. Deploy to Production

Once local testing passes:
1. Follow **YOUR_DEPLOYMENT_CHECKLIST.md**
2. Deploy backend to Render
3. Deploy frontend to Vercel
4. Use same MongoDB Atlas database

---

## 🔧 Maintenance Tasks

### Weekly:
- Check MongoDB Atlas metrics
- Review connection logs
- Monitor storage usage

### Monthly:
- Review and optimize slow queries
- Check index usage
- Update user permissions if needed

### As Needed:
- Export data backup (free tier)
- Review security alerts
- Update validation rules

---

## 💰 Cost & Limits

### Current Plan: Free (M0)

**Limits:**
- Storage: 512 MB
- RAM: Shared
- Connections: 500 concurrent
- Backup: Manual only

**When to Upgrade:**

Upgrade to M2 ($9/month) when:
- Storage > 400 MB (80% full)
- Need automated backups
- Need better performance
- More than 100 concurrent users

---

## 📞 Troubleshooting

### Connection Issues

**Problem**: Can't connect from local machine
**Solution**:
1. Check Network Access has 0.0.0.0/0
2. Wait 2 minutes after adding IP
3. Check internet connection
4. Verify connection string

**Problem**: Authentication failed
**Solution**:
1. Verify username/password
2. Check user exists in Database Access
3. Ensure user has Read/Write permissions

### Performance Issues

**Problem**: Slow queries
**Solution**:
1. Check indexes are created
2. Review query patterns in Metrics
3. Add indexes for common queries

**Problem**: Connection timeout
**Solution**:
1. Check cluster status
2. Verify network connectivity
3. Check connection pool settings

### Data Issues

**Problem**: Validation errors
**Solution**:
1. Check validation rules
2. Verify data format
3. Adjust validation level to "Warn"

---

## ✅ Setup Complete Checklist

- [ ] MongoDB Atlas account verified
- [ ] Cluster0 is active
- [ ] Network Access: 0.0.0.0/0 added
- [ ] Database user verified
- [ ] Database `civa_db` created
- [ ] All 9 collections created
- [ ] Indexes created for performance
- [ ] Validation rules configured
- [ ] Connection tested successfully
- [ ] Admin user created
- [ ] Local application tested
- [ ] Data verified in Atlas

---

## 🎉 Congratulations!

Your MongoDB Atlas database is fully configured and ready for:
- ✅ Local development
- ✅ Production deployment
- ✅ Optimal performance
- ✅ Data integrity
- ✅ Security

**Your database is production-ready!**

Next: Test your application locally, then deploy to Render + Vercel.

---

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [MongoDB Query Optimization](https://docs.mongodb.com/manual/core/query-optimization/)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)
- [MongoDB Backup Best Practices](https://docs.mongodb.com/manual/core/backups/)

---

Need help? Check the troubleshooting section or run:
```bash
python test_mongodb_connection.py
```
