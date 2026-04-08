# Supabase to MongoDB Migration Status

## Current Status: PARTIALLY MIGRATED ⚠️

The backend is fully using MongoDB, but the frontend still has Supabase dependencies that need to be removed.

---

## ✅ Backend - FULLY MIGRATED TO MONGODB

### What's Working:
- **Authentication**: Using `mongodb_auth.py` router with JWT tokens
- **User Management**: `mongodb_users.py` service handles all user operations
- **Database**: MongoDB is the primary database (`MONGODB_URL`, `MONGODB_DB_NAME`)
- **All routers**: Using MongoDB for data storage

### Backend Files Status:
- ✅ `backend/app/routers/mongodb_auth.py` - MongoDB authentication (active)
- ✅ `backend/app/services/mongodb_users.py` - MongoDB user service
- ✅ `backend/app/database/mongodb.py` - MongoDB connection
- ✅ `backend/app/main.py` - Using MongoDB auth router
- ⚠️ `backend/app/routers/auth.py` - OLD Supabase auth (not used, can be deleted)
- ⚠️ `backend/create_super_admin.py` - Still imports Supabase (legacy script)
- ⚠️ `backend/migrate_to_mongodb.py` - Migration script (can be kept for reference)

---

## ❌ Frontend - STILL HAS SUPABASE DEPENDENCIES

### Files Using Supabase:

#### 1. **src/integrations/supabase/** (Entire folder)
- `src/integrations/supabase/client.ts` - Supabase client initialization
- `src/integrations/supabase/types.ts` - Supabase TypeScript types
- **Action**: DELETE entire folder

#### 2. **src/components/GoogleSignInButton.tsx**
- Uses Supabase OAuth for Google sign-in
- **Action**: Replace with MongoDB backend API call or remove if not needed

#### 3. **src/hooks/useChat.ts**
- Has dual logic for Supabase users vs Google users
- Calls `supabase.functions.invoke('chat', ...)` for non-Google users
- **Action**: Remove Supabase logic, use only MongoDB backend API

#### 4. **src/pages/ResetPassword.tsx**
- Uses `supabase.auth.updateUser()` for password reset
- Uses `supabase.auth.getSession()` for session validation
- **Action**: Replace with MongoDB backend API calls

---

## 🔧 Configuration Files to Clean

### Environment Files:
1. **backend/.env** - Remove Supabase config:
   ```env
   # REMOVE THESE:
   SUPABASE_URL=https://xzqyvaixjbgxspltvjpg.supabase.co
   SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

2. **backend/.env.example** - Remove Supabase section
3. **backend/.env.production.example** - Remove Supabase section
4. **.env.example** - Remove Supabase frontend config
5. **.env.production.example** - Remove Supabase frontend config

### Backend Config:
6. **backend/app/config.py** - Remove Supabase settings:
   ```python
   # REMOVE THESE:
   SUPABASE_URL: str = ""
   SUPABASE_SERVICE_KEY: str = ""
   ```

---

## 📋 Migration Action Plan

### Phase 1: Remove Unused Backend Files
- [ ] Delete `backend/app/routers/auth.py` (old Supabase auth)
- [ ] Update `backend/create_super_admin.py` to remove Supabase import
- [ ] Archive `backend/migrate_to_mongodb.py` (keep for reference)

### Phase 2: Update Frontend Components

#### A. Remove Google Sign-In (if not needed)
- [ ] Delete `src/components/GoogleSignInButton.tsx`
- [ ] Remove references from auth pages

#### B. OR Implement Google OAuth via Backend
- [ ] Create backend endpoint for Google OAuth
- [ ] Update `GoogleSignInButton.tsx` to use backend API
- [ ] Remove Supabase client dependency

#### C. Fix Chat Hook
- [ ] Remove all Supabase logic from `src/hooks/useChat.ts`
- [ ] Use only MongoDB backend API for chat
- [ ] Remove localStorage dual logic (Google vs Supabase users)

#### D. Fix Password Reset
- [ ] Update `src/pages/ResetPassword.tsx` to use backend API
- [ ] Remove Supabase auth calls
- [ ] Use MongoDB backend endpoints

### Phase 3: Remove Supabase Integration
- [ ] Delete `src/integrations/supabase/` folder
- [ ] Remove `@supabase/supabase-js` from package.json
- [ ] Run `npm uninstall @supabase/supabase-js`

### Phase 4: Clean Configuration
- [ ] Remove Supabase config from all .env files
- [ ] Remove Supabase config from `backend/app/config.py`
- [ ] Update `DATABASE_SETUP.md` to remove Supabase instructions

### Phase 5: Update Documentation
- [ ] Update `DEPLOYMENT_GUIDE.md` - remove Supabase references
- [ ] Update `DATABASE_SETUP.md` - MongoDB only
- [ ] Update `QUICK_DEPLOY.md` - remove Supabase steps

---

## 🚨 Critical Issues to Address

### 1. Google Sign-In
**Current**: Uses Supabase OAuth
**Options**:
- **Option A**: Remove Google sign-in entirely (simplest)
- **Option B**: Implement Google OAuth in backend using `python-social-auth` or similar
- **Option C**: Use Google OAuth directly in frontend, send token to backend for verification

### 2. Chat Functionality
**Current**: Calls `supabase.functions.invoke('chat', ...)` for AI responses
**Fix**: Create backend endpoint `/api/chat/send` that handles AI chat

### 3. Password Reset
**Current**: Uses Supabase auth methods
**Fix**: Backend already has `/api/auth/reset-password` endpoint, just needs frontend integration

---

## 📦 Dependencies to Remove

### Frontend (package.json):
```bash
npm uninstall @supabase/supabase-js
```

### Backend (requirements.txt):
Check if `supabase` is listed and remove it:
```bash
# Remove from requirements.txt if present:
supabase
```

---

## ✅ Recommended Next Steps

1. **Immediate**: Remove Supabase config from environment files
2. **High Priority**: Fix chat functionality to use backend API
3. **High Priority**: Fix password reset to use backend API
4. **Medium Priority**: Decide on Google sign-in strategy
5. **Low Priority**: Clean up documentation
6. **Final**: Delete Supabase integration folder and uninstall dependencies

---

## 🔍 Search Results Summary

### Supabase References Found:
- **Backend**: 3 files (mostly legacy/migration scripts)
- **Frontend**: 4 files (active usage in components/hooks)
- **Config**: 6 environment/config files
- **Docs**: 1 documentation file (DATABASE_SETUP.md)

### Total Files to Update: ~14 files
### Total Files to Delete: ~3 files + 1 folder

---

## 💡 Notes

- The backend migration is complete and working well
- Frontend still depends on Supabase for auth and chat
- No data loss risk - MongoDB is already the source of truth
- This is a frontend-only cleanup task
