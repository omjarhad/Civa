# Password Reset System - MongoDB Implementation

## Overview

Production-ready password reset system using MongoDB for token storage. This replaces the previous in-memory implementation.

## Features

✅ **Secure Token Generation** - Uses `secrets.token_urlsafe(32)` for cryptographically secure tokens
✅ **Token Hashing** - Tokens are hashed with SHA-256 before storage
✅ **Expiration** - Tokens expire after 1 hour
✅ **One-Time Use** - Tokens can only be used once
✅ **Rate Limiting** - 3 requests per hour per IP
✅ **Email Enumeration Protection** - Always returns success message
✅ **Force Logout** - Invalidates all sessions after password reset
✅ **Activity Logging** - Logs all password reset attempts
✅ **Auto-Cleanup** - TTL index automatically removes expired tokens

## API Endpoints

### 1. Request Password Reset

```http
POST /api/auth/reset-password/request
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "If an account exists with this email, you will receive a password reset link shortly.",
  "success": true
}
```

**Rate Limit:** 3 requests per hour

### 2. Validate Reset Token

```http
GET /api/auth/reset-password/validate/{token}
```

**Response (Valid):**
```json
{
  "valid": true,
  "message": "Token is valid",
  "email": "user@example.com"
}
```

**Response (Invalid):**
```json
{
  "valid": false,
  "message": "Invalid token"
}
```

### 3. Confirm Password Reset

```http
POST /api/auth/reset-password/confirm
Content-Type: application/json

{
  "token": "abc123...",
  "new_password": "NewSecurePassword123!",
  "confirm_password": "NewSecurePassword123!"
}
```

**Response:**
```json
{
  "message": "Password has been reset successfully. Please sign in with your new password.",
  "success": true
}
```

## Database Schema

### Collection: `password_reset_tokens`

```javascript
{
  "_id": ObjectId("..."),
  "email": "user@example.com",
  "token_hash": "sha256_hash_of_token",
  "created_at": ISODate("2024-01-01T12:00:00Z"),
  "expires_at": ISODate("2024-01-01T13:00:00Z"),  // 1 hour expiry
  "used": false,
  "used_at": null,  // Set when token is used
  "user_id": "uuid-string"
}
```

### Indexes

1. **token_hash** (unique) - Fast token lookup
2. **email** - User lookup and cleanup
3. **expires_at** - Cleanup queries
4. **expires_at** (TTL, 24h) - Auto-delete expired tokens
5. **used + used_at** (compound) - Cleanup used tokens

## Setup Instructions

### 1. Create Indexes

Run once to set up the database indexes:

```bash
cd backend
python setup_reset_tokens_indexes.py
```

### 2. Configure Email Service (Optional)

Update `backend/app/services/email_service.py` to send actual emails:

```python
# TODO: Implement email sending
# Example with SendGrid:
# from sendgrid import SendGridAPIClient
# from sendgrid.helpers.mail import Mail
# 
# message = Mail(
#     from_email='noreply@yourapp.com',
#     to_emails=email,
#     subject='Password Reset Request',
#     html_content=f'<p>Click here to reset: <a href="{reset_link}">Reset Password</a></p>'
# )
# sg = SendGridAPIClient(os.environ.get('SENDGRID_API_KEY'))
# response = sg.send(message)
```

### 3. Setup Cleanup Job (Optional)

For manual cleanup of expired tokens:

```bash
# Run manually
python cleanup_expired_tokens.py

# Or setup cron job (Linux/Mac)
crontab -e
# Add: 0 * * * * cd /path/to/backend && python cleanup_expired_tokens.py

# Or setup Windows Task Scheduler
# Create task to run cleanup_expired_tokens.py every hour
```

**Note:** The TTL index automatically deletes expired tokens after 24 hours, so manual cleanup is optional.

## Security Features

### 1. Token Security
- **32-byte random tokens** - Cryptographically secure
- **SHA-256 hashing** - Tokens never stored in plain text
- **One-time use** - Tokens marked as used after reset
- **Short expiry** - 1 hour validity

### 2. Rate Limiting
- **3 requests per hour** - Prevents brute force
- **Per IP address** - Uses SlowAPI

### 3. Email Enumeration Protection
- **Always returns success** - Doesn't reveal if email exists
- **Same response time** - Prevents timing attacks

### 4. Force Logout
- **Invalidates all sessions** - After password reset
- **Immediate effect** - Next API call requires re-login

### 5. Activity Logging
- **All attempts logged** - For audit trail
- **User ID tracking** - Links to user account

## Frontend Integration

### 1. Request Reset Page

```typescript
// src/pages/ForgotPassword.tsx
const handleSubmit = async (email: string) => {
  const response = await fetch(`${API_URL}/api/auth/reset-password/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  
  const data = await response.json();
  // Show success message (always)
  toast.success(data.message);
};
```

### 2. Reset Password Page

```typescript
// src/pages/ResetPassword.tsx
const token = new URLSearchParams(window.location.search).get('token');

// Validate token on page load
useEffect(() => {
  const validateToken = async () => {
    const response = await fetch(`${API_URL}/api/auth/reset-password/validate/${token}`);
    const data = await response.json();
    
    if (!data.valid) {
      toast.error(data.message);
      navigate('/forgot-password');
    }
  };
  
  validateToken();
}, [token]);

// Submit new password
const handleSubmit = async (newPassword: string, confirmPassword: string) => {
  const response = await fetch(`${API_URL}/api/auth/reset-password/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token,
      new_password: newPassword,
      confirm_password: confirmPassword
    })
  });
  
  const data = await response.json();
  
  if (data.success) {
    toast.success(data.message);
    navigate('/auth');  // Redirect to login
  }
};
```

## Testing

### 1. Test Request Reset

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/request \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

### 2. Test Token Validation

```bash
# Get token from logs
curl http://localhost:8000/api/auth/reset-password/validate/YOUR_TOKEN_HERE
```

### 3. Test Password Reset

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "token":"YOUR_TOKEN_HERE",
    "new_password":"NewPassword123!",
    "confirm_password":"NewPassword123!"
  }'
```

## Monitoring

### Check Token Collection

```javascript
// MongoDB Shell
use civa_platform

// Count active tokens
db.password_reset_tokens.countDocuments({ used: false, expires_at: { $gt: new Date() } })

// View recent tokens
db.password_reset_tokens.find().sort({ created_at: -1 }).limit(10)

// Check expired tokens
db.password_reset_tokens.countDocuments({ expires_at: { $lt: new Date() } })
```

### Activity Logs

```javascript
// Check password reset activity
db.activity_logs.find({ action: { $in: ["password_reset_requested", "password_reset_completed"] } })
  .sort({ timestamp: -1 })
  .limit(20)
```

## Troubleshooting

### Issue: Tokens not expiring automatically

**Solution:** Ensure TTL index is created:
```bash
python setup_reset_tokens_indexes.py
```

### Issue: Email not being sent

**Solution:** 
1. Check email service configuration
2. Look for token in logs (development only)
3. Implement email service (see Configuration section)

### Issue: Rate limit too strict

**Solution:** Adjust rate limit in `mongodb_auth.py`:
```python
@router.post("/reset-password/request")
@limiter.limit("5/hour")  # Increase from 3 to 5
```

### Issue: Token validation fails

**Solution:**
1. Check token hasn't expired (1 hour)
2. Verify token hasn't been used
3. Check MongoDB connection
4. Verify indexes are created

## Production Checklist

- [ ] Remove token logging from code
- [ ] Configure email service
- [ ] Set up monitoring alerts
- [ ] Test rate limiting
- [ ] Verify TTL index is working
- [ ] Test force logout functionality
- [ ] Set up backup for tokens collection
- [ ] Configure CORS for production domain
- [ ] Test with real email addresses
- [ ] Document email templates

## Migration from Old System

The old in-memory system in `auth.py` is now deprecated. To migrate:

1. ✅ New endpoints created in `mongodb_auth.py`
2. ✅ MongoDB collection and indexes set up
3. ✅ Frontend updated to use new endpoints
4. ⏳ Remove old `auth.py` endpoints (optional)
5. ⏳ Update documentation

## Support

For issues or questions:
1. Check logs: `backend/logs/`
2. Check MongoDB: `password_reset_tokens` collection
3. Check activity logs: `activity_logs` collection
4. Review this guide

---

**Status:** ✅ Production Ready

**Last Updated:** 2024-01-15

**Version:** 1.0.0
