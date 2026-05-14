# Password Reset Flow Diagram

## Complete Password Reset Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PASSWORD RESET FLOW                              │
└─────────────────────────────────────────────────────────────────────┘

┌──────────┐                                                  ┌──────────┐
│  User    │                                                  │ MongoDB  │
│ (Client) │                                                  │ Database │
└────┬─────┘                                                  └────┬─────┘
     │                                                              │
     │  1. POST /api/auth/reset-password/request                   │
     │     { email: "user@example.com" }                           │
     ├──────────────────────────────────────────────────────────►  │
     │                                                              │
     │                    ┌─────────────────────────────────┐      │
     │                    │ • Check if user exists          │      │
     │                    │ • Generate secure token (32B)   │      │
     │                    │ • Hash token (SHA-256)          │      │
     │                    │ • Store in MongoDB              │      │
     │                    │ • Set expiry (1 hour)           │      │
     │                    │ • Log activity                  │      │
     │                    └─────────────────────────────────┘      │
     │                                                              │
     │  ◄────────────────────────────────────────────────────────  │
     │  { message: "Reset link sent", success: true }              │
     │                                                              │
     │  2. Email sent with reset link (in production)              │
     │     http://app.com/reset-password?token=abc123...           │
     │                                                              │
     │  3. User clicks link, frontend validates token              │
     │     GET /api/auth/reset-password/validate/{token}           │
     ├──────────────────────────────────────────────────────────►  │
     │                                                              │
     │                    ┌─────────────────────────────────┐      │
     │                    │ • Hash incoming token           │      │
     │                    │ • Look up in MongoDB            │      │
     │                    │ • Check expiration              │      │
     │                    │ • Check if already used         │      │
     │                    └─────────────────────────────────┘      │
     │                                                              │
     │  ◄────────────────────────────────────────────────────────  │
     │  { valid: true, email: "user@example.com" }                 │
     │                                                              │
     │  4. User enters new password                                │
     │     POST /api/auth/reset-password/confirm                   │
     │     { token, new_password, confirm_password }               │
     ├──────────────────────────────────────────────────────────►  │
     │                                                              │
     │                    ┌─────────────────────────────────┐      │
     │                    │ • Validate passwords match      │      │
     │                    │ • Check password strength       │      │
     │                    │ • Verify token again            │      │
     │                    │ • Hash new password (bcrypt)    │      │
     │                    │ • Update user password          │      │
     │                    │ • Mark token as used            │      │
     │                    │ • Set force_logout_after        │      │
     │                    │ • Log activity                  │      │
     │                    └─────────────────────────────────┘      │
     │                                                              │
     │  ◄────────────────────────────────────────────────────────  │
     │  { message: "Password reset successful", success: true }    │
     │                                                              │
     │  5. User redirected to login page                           │
     │     All existing sessions invalidated                       │
     │                                                              │
     │  6. User logs in with new password                          │
     │     POST /api/auth/signin                                   │
     │     { email, password: new_password }                       │
     ├──────────────────────────────────────────────────────────►  │
     │                                                              │
     │  ◄────────────────────────────────────────────────────────  │
     │  { token: "jwt_token", user: {...} }                        │
     │                                                              │
     ▼                                                              ▼
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                               │
└─────────────────────────────────────────────────────────────────────┘

Layer 1: Rate Limiting
├─ 3 requests per hour per IP
├─ Prevents brute force attacks
└─ Uses SlowAPI middleware

Layer 2: Token Security
├─ 32-byte cryptographically secure tokens
├─ SHA-256 hashing before storage
├─ Never stored in plain text
└─ One-time use only

Layer 3: Expiration
├─ Tokens expire after 1 hour
├─ TTL index auto-deletes after 24 hours
└─ Used tokens marked and logged

Layer 4: Email Enumeration Protection
├─ Always returns success message
├─ Doesn't reveal if email exists
└─ Same response time for all requests

Layer 5: Password Validation
├─ Minimum 8 characters
├─ Passwords must match
└─ Cannot reuse current password

Layer 6: Force Logout
├─ Invalidates all sessions after reset
├─ Uses force_logout_after timestamp
└─ Immediate effect on next API call

Layer 7: Activity Logging
├─ All attempts logged
├─ Includes user ID and email
└─ Audit trail for security
```

## Database Schema

```
┌─────────────────────────────────────────────────────────────────────┐
│              password_reset_tokens Collection                        │
└─────────────────────────────────────────────────────────────────────┘

{
  "_id": ObjectId("..."),
  "email": "user@example.com",           // User's email
  "token_hash": "sha256_hash_of_token",  // Hashed token
  "created_at": ISODate("..."),          // When token was created
  "expires_at": ISODate("..."),          // When token expires (1h)
  "used": false,                         // Whether token was used
  "used_at": null,                       // When token was used
  "user_id": "uuid-string"               // User ID reference
}

Indexes:
├─ token_hash (unique)        → Fast token lookup
├─ email                      → User queries
├─ expires_at                 → Cleanup queries
├─ expires_at (TTL, 24h)      → Auto-delete expired tokens
└─ used + used_at (compound)  → Cleanup used tokens
```

## Token Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                      TOKEN LIFECYCLE                                 │
└─────────────────────────────────────────────────────────────────────┘

1. CREATED
   ├─ User requests password reset
   ├─ Token generated (32 bytes)
   ├─ Token hashed (SHA-256)
   ├─ Stored in MongoDB
   └─ Status: { used: false, expires_at: +1h }

2. SENT (in production)
   ├─ Email sent to user
   ├─ Contains reset link with token
   └─ User has 1 hour to use it

3. VALIDATED
   ├─ User clicks link
   ├─ Frontend validates token
   ├─ Backend checks:
   │  ├─ Token exists
   │  ├─ Not expired
   │  └─ Not used
   └─ Returns email if valid

4. USED
   ├─ User submits new password
   ├─ Password updated
   ├─ Token marked as used
   ├─ used_at timestamp set
   └─ Status: { used: true, used_at: now }

5. EXPIRED
   ├─ After 1 hour from creation
   ├─ Cannot be used anymore
   └─ Will be auto-deleted after 24h

6. DELETED
   ├─ TTL index auto-deletes after 24h
   ├─ Or manual cleanup script
   └─ Removed from database
```

## Error Handling

```
┌─────────────────────────────────────────────────────────────────────┐
│                      ERROR SCENARIOS                                 │
└─────────────────────────────────────────────────────────────────────┘

Scenario 1: Invalid Token
├─ User provides wrong token
├─ Response: { valid: false, message: "Invalid token" }
└─ Action: Show error, redirect to forgot password

Scenario 2: Expired Token
├─ Token older than 1 hour
├─ Response: { valid: false, message: "Token has expired" }
└─ Action: Show error, allow new request

Scenario 3: Already Used Token
├─ Token already used for reset
├─ Response: { valid: false, message: "Token already used" }
└─ Action: Show error, redirect to login

Scenario 4: Rate Limit Exceeded
├─ More than 3 requests in 1 hour
├─ Response: 429 Too Many Requests
└─ Action: Show error, ask to wait

Scenario 5: Passwords Don't Match
├─ new_password != confirm_password
├─ Response: 400 Bad Request
└─ Action: Show error, allow retry

Scenario 6: Weak Password
├─ Password less than 8 characters
├─ Response: 400 Bad Request
└─ Action: Show error, enforce rules
```

## Monitoring & Maintenance

```
┌─────────────────────────────────────────────────────────────────────┐
│                  MONITORING & MAINTENANCE                            │
└─────────────────────────────────────────────────────────────────────┘

Daily Checks:
├─ Monitor active tokens count
├─ Check for unusual activity
├─ Review failed attempts
└─ Verify TTL index is working

Weekly Tasks:
├─ Review activity logs
├─ Check rate limit effectiveness
├─ Analyze reset patterns
└─ Update email templates

Monthly Tasks:
├─ Security audit
├─ Performance review
├─ Update documentation
└─ Test disaster recovery

Automated:
├─ TTL index deletes expired tokens (24h)
├─ Activity logging (all attempts)
├─ Rate limiting (3/hour)
└─ Force logout (on password reset)
```

## Integration Points

```
┌─────────────────────────────────────────────────────────────────────┐
│                    INTEGRATION POINTS                                │
└─────────────────────────────────────────────────────────────────────┘

Frontend:
├─ /forgot-password page
│  └─ Calls: POST /api/auth/reset-password/request
├─ /reset-password page
│  ├─ Calls: GET /api/auth/reset-password/validate/{token}
│  └─ Calls: POST /api/auth/reset-password/confirm
└─ /auth page (login after reset)

Backend:
├─ mongodb_auth.py (endpoints)
├─ mongodb_users.py (user operations)
├─ activity_logs.py (logging)
└─ email_service.py (email sending)

Database:
├─ users collection (password updates)
├─ password_reset_tokens collection (token storage)
└─ activity_logs collection (audit trail)

External Services:
├─ Email provider (SendGrid, AWS SES, etc.)
├─ Rate limiter (SlowAPI)
└─ Monitoring (optional: Sentry, DataDog)
```

---

**Visual Flow Complete!** 🎉

This diagram shows the complete password reset flow with all security layers, error handling, and integration points.
