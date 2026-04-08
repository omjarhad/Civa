# Quick Guide: Remove Supabase from CIVA Platform

## Summary
Your backend is fully using MongoDB. The frontend still has Supabase dependencies that need removal.

---

## 🚀 Quick Cleanup (5 Steps)

### Step 1: Remove Supabase from Environment Files

**backend/.env** - Remove these lines:
```env
# Supabase Configuration
SUPABASE_URL=https://xzqyvaixjbgxspltvjpg.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**backend/.env.example** - Remove Supabase section

**backend/.env.production.example** - Remove Supabase section

**.env.example** - Remove:
```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

**.env.production.example** - Remove Supabase section

### Step 2: Update Backend Config

**backend/app/config.py** - Remove:
```python
# Supabase
SUPABASE_URL: str = ""
SUPABASE_SERVICE_KEY: str = ""
```

### Step 3: Remove Supabase Dependencies

**Frontend:**
```bash
npm uninstall @supabase/supabase-js
```

**Backend (requirements.txt):**
Remove line: `supabase==2.3.4`

**Backend (requirements_production.txt):**
Remove lines:
```
# Optional: Supabase (if using)
supabase==2.3.0
```

### Step 4: Delete Supabase Integration Folder

```bash
# Windows (PowerShell)
Remove-Item -Recurse -Force src/integrations/supabase

# Or manually delete the folder:
# src/integrations/supabase/
```

### Step 5: Fix Frontend Components

You have 3 options:

#### Option A: Quick Fix (Disable Features Temporarily)
Comment out or remove:
- Google Sign-In button from auth pages
- Password reset page (or show "Contact admin" message)
- Supabase chat logic in useChat.ts

#### Option B: Full Fix (Recommended)
See detailed instructions in `SUPABASE_TO_MONGODB_MIGRATION_STATUS.md`

#### Option C: I Can Help
Let me know and I'll help you:
1. Remove Google Sign-In
2. Fix chat to use backend API
3. Fix password reset to use backend API

---

## ⚠️ Files That Will Break After Cleanup

These files import Supabase and will need updates:

1. **src/components/GoogleSignInButton.tsx** - Remove or rewrite
2. **src/hooks/useChat.ts** - Remove Supabase logic
3. **src/pages/ResetPassword.tsx** - Use backend API instead

---

## 🔧 Backend Files to Clean (Optional)

These are legacy files not actively used:

1. **backend/app/routers/auth.py** - Old Supabase auth (DELETE)
2. **backend/create_super_admin.py** - Update to remove Supabase import
3. **backend/migrate_to_mongodb.py** - Keep for reference or delete

---

## ✅ What to Do Next

Choose your approach:

### Approach 1: Clean Config Only (Safe)
- Remove Supabase from .env files
- Remove from config.py
- Keep frontend as-is (will show errors but won't break)

### Approach 2: Full Cleanup (Recommended)
- Do Approach 1
- Remove Supabase dependencies
- Delete integration folder
- Fix/remove affected components

### Approach 3: Let Me Help
- Tell me which features you want to keep:
  - Google Sign-In? (Yes/No)
  - Chat functionality? (Yes - needs backend API)
  - Password Reset? (Yes - needs backend API)
- I'll update the code for you

---

## 🎯 My Recommendation

**Do this now:**
1. Remove Supabase config from .env files (Step 1)
2. Update backend/app/config.py (Step 2)
3. Remove from requirements.txt (Step 3)

**Then decide:**
- Do you need Google Sign-In?
- Do you need password reset?
- Do you need chat?

**Then I'll help you:**
- Implement what you need using MongoDB backend
- Remove what you don't need
- Clean up the rest

---

## 📞 Need Help?

Just tell me:
1. "Remove Supabase config only" - I'll clean env files
2. "Remove Supabase completely" - I'll do full cleanup
3. "Fix features to use MongoDB" - I'll update components

What would you like me to do?
