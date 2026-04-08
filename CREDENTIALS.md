# 🔐 CIVA Platform - Login Credentials

## Default User Accounts

All accounts have been created in MongoDB Atlas and are ready to use.

---

## 1. Super Admin Account

**Role**: Super Admin (Full System Access)

```
Email: admin@civa.com
Password: Admin@123
```

**Access**:
- ✅ Admin Panel: http://localhost:5173/admin
- ✅ Main App: http://localhost:5173/auth
- ✅ All features and settings
- ✅ User management
- ✅ System configuration

---

## 2. VRM Account (Verification Review Manager)

**Role**: VRM (Questionnaire Review & Approval)

```
Email: vrm@civa.com
Password: VRM@123
```

**Access**:
- ✅ VRM Panel: http://localhost:5173/vrm
- ✅ Questionnaire review dashboard
- ✅ Approve/reject questionnaires
- ✅ View submission statistics

---

## MongoDB Atlas Connection

**Database**: `civa_db`

**Connection String**:
```
mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
```

**Collections Created**:
1. users (2 users: admin + vrm)
2. documents
3. chat_messages
4. quiz_results
5. audit_logs
6. activity_logs
7. subscriptions
8. translations
9. vault_documents

---

## API Access

**Backend URL**: http://localhost:8000

**API Documentation**: http://localhost:8000/docs

**Health Check**: http://localhost:8000/health

---

## Security Notes

⚠️ **IMPORTANT**: These are default credentials for development only!

**Before Production**:
1. Change all default passwords
2. Use strong, unique passwords
3. Enable 2FA if available
4. Rotate credentials regularly
5. Never commit credentials to Git

**Password Requirements**:
- Minimum 8 characters
- Include uppercase letters
- Include lowercase letters
- Include numbers
- Special characters recommended

---

## User Roles Explained

### Super Admin
- Full system access
- User management (create, edit, delete users)
- System configuration
- View all data and logs
- Manage subscriptions
- Access all modules

### VRM (Verification Review Manager)
- Review submitted questionnaires
- Approve or reject submissions
- Add review comments
- View submission statistics
- Limited to questionnaire workflow only

### Regular User (can be created via signup)
- Access main application features
- Create and manage documents
- Use AI chat
- Take quizzes
- Manage personal profile
- Subscribe to agents

---

## Creating Additional Users

### Via Admin Panel:
1. Login as admin@civa.com
2. Go to Admin Panel
3. Navigate to User Management
4. Click "Create User"

### Via Backend Script:
```bash
cd backend

# Create regular user
python create_mongodb_admin.py

# Create VRM user
python create_vrm_user.py email@example.com password123
```

### Via API:
POST http://localhost:8000/api/auth/signup
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "first_name": "John",
  "last_name": "Doe"
}
```

---

## Testing Credentials

You can test login with these credentials:

**Admin Test**:
```bash
curl -X POST http://localhost:8000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@civa.com","password":"Admin@123"}'
```

**VRM Test**:
```bash
curl -X POST http://localhost:8000/api/vrm/login \
  -H "Content-Type: application/json" \
  -d '{"email":"vrm@civa.com","password":"VRM@123"}'
```

---

## Deployment Credentials

When deploying to production (Render + Vercel):

### For Render (Backend):
Add these environment variables:
```env
MONGODB_URL=mongodb+srv://omjarhad9090_db_user:UP9XMxnU9EzjA7RS@cluster0.4vexlev.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=civa_db
SECRET_KEY=<generate-new-strong-key>
```

### Create Production Users:
1. Use Render Shell
2. Run: `python create_admin_auto.py`
3. Run: `python create_vrm_auto.py`
4. Change default passwords immediately

---

## Quick Reference

| Account Type | Email | Password | Access URL |
|-------------|-------|----------|------------|
| Super Admin | admin@civa.com | Admin@123 | /admin |
| VRM | vrm@civa.com | VRM@123 | /vrm |
| Regular User | (signup) | (signup) | /auth |

---

## Support

If you need to reset passwords or create new accounts:

1. **Via MongoDB Atlas**:
   - Go to Browse Collections
   - Find user in `users` collection
   - Update password_hash (use script to generate)

2. **Via Backend Script**:
   ```bash
   cd backend
   python create_mongodb_admin.py  # Interactive
   ```

3. **Via API**:
   - Use password reset endpoint (if implemented)
   - Or admin user management endpoints

---

**Status**: ✅ All credentials created and ready to use!

**Last Updated**: Setup completed successfully
