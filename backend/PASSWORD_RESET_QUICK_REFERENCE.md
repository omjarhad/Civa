# Password Reset - Quick Reference Card

## 🚀 Quick Start

```bash
# 1. Start backend (indexes created automatically)
cd backend
python -m uvicorn app.main:app --reload

# 2. Test the system
python test_password_reset.py
```

## 📡 API Endpoints

### Request Reset
```bash
POST /api/auth/reset-password/request
Body: { "email": "user@example.com" }
Rate Limit: 3/hour
```

### Validate Token
```bash
GET /api/auth/reset-password/validate/{token}
Returns: { "valid": true, "email": "..." }
```

### Confirm Reset
```bash
POST /api/auth/reset-password/confirm
Body: {
  "token": "...",
  "new_password": "...",
  "confirm_password": "..."
}
```

## 🔐 Security Features

| Feature | Value |
|---------|-------|
| Token Length | 32 bytes |
| Hashing | SHA-256 |
| Expiration | 1 hour |
| Rate Limit | 3/hour |
| One-Time Use | ✅ Yes |
| Force Logout | ✅ Yes |

## 📊 MongoDB Queries

```javascript
// Count active tokens
db.password_reset_tokens.countDocuments({ 
  used: false, 
  expires_at: { $gt: new Date() } 
})

// View recent tokens
db.password_reset_tokens.find()
  .sort({ created_at: -1 })
  .limit(10)

// Check activity
db.activity_logs.find({ 
  action: /password_reset/ 
}).sort({ timestamp: -1 })
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Token not found | Check MongoDB connection |
| Token expired | Request new reset |
| Rate limited | Wait 1 hour |
| Email not sent | Configure email service |
| Indexes missing | Run setup script |

## 📝 Files Reference

| File | Purpose |
|------|---------|
| `mongodb_auth.py` | API endpoints |
| `setup_reset_tokens_indexes.py` | Create indexes |
| `test_password_reset.py` | Test suite |
| `cleanup_expired_tokens.py` | Manual cleanup |
| `PASSWORD_RESET_GUIDE.md` | Full documentation |

## ⚡ Common Commands

```bash
# Setup indexes
python setup_reset_tokens_indexes.py

# Run tests
python test_password_reset.py

# Cleanup tokens
python cleanup_expired_tokens.py

# Check logs
tail -f logs/app.log | grep password_reset
```

## 🎯 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (validation failed) |
| 401 | Unauthorized |
| 429 | Rate limit exceeded |
| 500 | Server error |

## 📧 Email Template (TODO)

```html
<h2>Password Reset Request</h2>
<p>Click the link below to reset your password:</p>
<a href="{{reset_link}}">Reset Password</a>
<p>This link expires in 1 hour.</p>
<p>If you didn't request this, ignore this email.</p>
```

## ✅ Production Checklist

- [ ] Remove token logging
- [ ] Configure email service
- [ ] Test with real emails
- [ ] Set up monitoring
- [ ] Configure CORS
- [ ] Use HTTPS only
- [ ] Test rate limiting
- [ ] Verify TTL index
- [ ] Document email templates
- [ ] Set up alerts

---

**Quick Reference v1.0** | Last Updated: April 15, 2026
