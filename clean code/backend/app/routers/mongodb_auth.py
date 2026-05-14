"""
MongoDB-based authentication router
Replaces Supabase auth
"""

from fastapi import APIRouter, HTTPException, Depends, Header, Request
from fastapi.responses import JSONResponse
from app.models.mongodb_auth import SignUpRequest, SignInRequest, AuthResponse, UserResponse
from app.models.auth import PasswordResetRequest, PasswordResetConfirm, ChangePasswordRequest
from app.services.mongodb_users import mongodb_user_service
from app.database import activity_logs
from app.database.mongodb import get_database
from app.middleware.rate_limit import limiter, RATE_LIMITS
from typing import Optional
from datetime import datetime, timedelta
import logging
import secrets
import hashlib

router = APIRouter()
logger = logging.getLogger(__name__)

# MongoDB collection for password reset tokens
RESET_TOKENS_COLLECTION = "password_reset_tokens"

# Add explicit OPTIONS handlers for CORS preflight (without rate limiting)
@router.options("/signin")
@router.options("/signup") 
@router.options("/signout")
@router.options("/me")
@router.options("/change-password")
@router.options("/reset-password/request")
@router.options("/reset-password/confirm")
async def handle_cors_preflight(request: Request):
    """Handle CORS preflight requests without rate limiting"""
    logger.info(f"OPTIONS request received: {request.method} {request.url}")
    logger.info(f"Headers: {dict(request.headers)}")
    
    return JSONResponse(
        status_code=200,
        content={"message": "OK"},
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
            "Access-Control-Max-Age": "86400"
        }
    )

@router.post("/signup", response_model=AuthResponse)
@limiter.limit(RATE_LIMITS["auth"])
async def signup(request: Request, signup_request: SignUpRequest):
    """Register new user"""
    try:
        # Create user
        user = mongodb_user_service.create_user(
            email=signup_request.email,
            password=signup_request.password,
            metadata={
                "first_name": signup_request.first_name,
                "last_name": signup_request.last_name
            }
        )
        
        # Generate token
        token = mongodb_user_service.generate_token(user)
        
        # Log activity
        activity_logs.log_activity(
            user_id=user['id'],
            user_email=user['email'],
            action="signup",
            resource="auth"
        )
        
        logger.info(f"User registered: {signup_request.email}")
        
        return AuthResponse(
            token=token,
            user=user,
            message="Account created successfully"
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Signup error: {str(e)}")
        raise HTTPException(status_code=500, detail="Registration failed")

@router.post("/signin", response_model=AuthResponse)
@limiter.limit(RATE_LIMITS["auth"])
async def signin(request: Request, signin_request: SignInRequest):
    """Sign in user"""
    try:
        # Authenticate user
        user = mongodb_user_service.authenticate(signin_request.email, signin_request.password)
        
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Generate token
        token = mongodb_user_service.generate_token(user)
        
        # Log activity
        activity_logs.log_activity(
            user_id=user['id'],
            user_email=user['email'],
            action="signin",
            resource="auth"
        )
        
        logger.info(f"User signed in: {signin_request.email}")
        
        return AuthResponse(
            token=token,
            user=user,
            message="Signed in successfully"
        )
        
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Signin error: {str(e)}")
        raise HTTPException(status_code=500, detail="Sign in failed")

@router.post("/signout")
async def signout():
    """Sign out user (client-side token removal)"""
    return {"message": "Signed out successfully"}

@router.get("/me", response_model=UserResponse)
async def get_current_user(authorization: Optional[str] = Header(None)):
    """Get current user from token"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    payload = mongodb_user_service.verify_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    user = mongodb_user_service.get_user_by_id(payload['user_id'])
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user should be force logged out
    force_logout_after = user.get('force_logout_after')
    if force_logout_after:
        from datetime import datetime
        
        logger.info(f"Checking force logout for user {user['id']}, force_logout_after: {force_logout_after}")
        
        # Get token issued time
        token_issued_at = None
        
        if 'iat' in payload:
            token_issued_at = datetime.fromtimestamp(payload['iat'])
            logger.info(f"Token issued at (from iat): {token_issued_at}")
        else:
            # For old tokens without iat, calculate from exp
            if 'exp' in payload:
                token_issued_at = datetime.fromtimestamp(payload['exp']) - timedelta(days=7)
                logger.info(f"Token issued at (calculated from exp): {token_issued_at}")
        
        if token_issued_at:
            # If token was issued before force_logout_after, invalidate it
            if token_issued_at < force_logout_after:
                logger.info(f"Force logout triggered for user {user['id']} - token issued at {token_issued_at}, force logout after {force_logout_after}")
                raise HTTPException(status_code=401, detail="Session invalidated by administrator")
            else:
                logger.info(f"Token is newer than force_logout_after ({token_issued_at} >= {force_logout_after}), allowing access")
        else:
            # If we can't determine token age, force logout to be safe
            logger.warning(f"Cannot determine token age for user {user['id']}, forcing logout")
            raise HTTPException(status_code=401, detail="Session invalidated by administrator")
    
    return UserResponse(
        id=user['id'],
        email=user['email'],
        role=user['role'],
        status=user['status'],
        email_verified=user.get('email_verified', False)
    )

@router.post("/change-password")
async def change_password(
    request: ChangePasswordRequest,
    authorization: Optional[str] = Header(None)
):
    """Change user password"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    payload = mongodb_user_service.verify_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    try:
        user = mongodb_user_service.get_user_by_id(payload['user_id'])
        
        # Verify current password
        user_with_password = mongodb_user_service.users.find_one({"id": user['id']})
        if not mongodb_user_service.verify_password(request.current_password, user_with_password['password_hash']):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        
        # Update password
        new_hash = mongodb_user_service.hash_password(request.new_password)
        mongodb_user_service.update_user(user['id'], {"password_hash": new_hash})
        
        # Log activity
        activity_logs.log_activity(
            user_id=user['id'],
            user_email=user['email'],
            action="change_password",
            resource="auth"
        )
        
        return {"message": "Password changed successfully", "success": True}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Change password error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to change password")

def generate_reset_token() -> str:
    """Generate a secure random token for password reset"""
    return secrets.token_urlsafe(32)

def hash_token(token: str) -> str:
    """Hash token for secure storage"""
    return hashlib.sha256(token.encode()).hexdigest()

@router.post("/reset-password/request")
@limiter.limit("3/hour")  # Strict rate limit for password reset
async def request_password_reset(request_obj: Request, request: PasswordResetRequest):
    """
    Request password reset - stores token in MongoDB
    
    - Generates secure token
    - Stores hashed token in MongoDB
    - Sends email with reset link (if email service configured)
    - Token expires in 1 hour
    """
    try:
        email = request.email.lower()
        
        # Check if user exists (but don't reveal if they don't for security)
        user = mongodb_user_service.get_user_by_email(email)
        
        if user:
            # Generate reset token
            token = generate_reset_token()
            token_hash = hash_token(token)
            
            # Store in MongoDB
            db = get_database()
            reset_tokens = db[RESET_TOKENS_COLLECTION]
            
            # Delete any existing tokens for this email
            reset_tokens.delete_many({"email": email})
            
            # Create new token
            reset_tokens.insert_one({
                "email": email,
                "token_hash": token_hash,
                "created_at": datetime.utcnow(),
                "expires_at": datetime.utcnow() + timedelta(hours=1),
                "used": False,
                "user_id": user['id']
            })
            
            # TODO: Send email with reset link
            # For now, log the token (REMOVE IN PRODUCTION)
            logger.info(f"Password reset token for {email}: {token}")
            logger.info(f"Reset link: http://localhost:8080/reset-password?token={token}")
            
            # Log activity
            activity_logs.log_activity(
                user_id=user['id'],
                user_email=user['email'],
                action="password_reset_requested",
                resource="auth"
            )
        
        # Always return success to prevent email enumeration
        return {
            "message": "If an account exists with this email, you will receive a password reset link shortly.",
            "success": True
        }
        
    except Exception as e:
        logger.error(f"Password reset request error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to process password reset request")

@router.get("/reset-password/validate/{token}")
async def validate_reset_token(token: str):
    """
    Validate if a reset token is valid and not expired
    """
    try:
        token_hash = hash_token(token)
        
        db = get_database()
        reset_tokens = db[RESET_TOKENS_COLLECTION]
        
        token_data = reset_tokens.find_one({"token_hash": token_hash})
        
        if not token_data:
            return {"valid": False, "message": "Invalid token"}
        
        if datetime.utcnow() > token_data["expires_at"]:
            return {"valid": False, "message": "Token has expired"}
        
        if token_data["used"]:
            return {"valid": False, "message": "Token has already been used"}
        
        return {
            "valid": True,
            "message": "Token is valid",
            "email": token_data["email"]
        }
        
    except Exception as e:
        logger.error(f"Token validation error: {str(e)}")
        return {"valid": False, "message": "Invalid token"}

@router.post("/reset-password/confirm")
async def confirm_password_reset(request: PasswordResetConfirm):
    """
    Confirm password reset with token
    
    - Validates token
    - Updates user password
    - Marks token as used
    - Forces logout on all devices
    """
    try:
        # Validate passwords match
        if request.new_password != request.confirm_password:
            raise HTTPException(status_code=400, detail="Passwords do not match")
        
        # Validate password strength
        if len(request.new_password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
        
        # Validate token
        token_hash = hash_token(request.token)
        
        db = get_database()
        reset_tokens = db[RESET_TOKENS_COLLECTION]
        
        token_data = reset_tokens.find_one({"token_hash": token_hash})
        
        if not token_data:
            raise HTTPException(status_code=400, detail="Invalid token")
        
        if datetime.utcnow() > token_data["expires_at"]:
            raise HTTPException(status_code=400, detail="Token has expired")
        
        if token_data["used"]:
            raise HTTPException(status_code=400, detail="Token has already been used")
        
        # Update password
        new_hash = mongodb_user_service.hash_password(request.new_password)
        mongodb_user_service.update_user(token_data["user_id"], {
            "password_hash": new_hash,
            "force_logout_after": datetime.utcnow()  # Force logout on all devices
        })
        
        # Mark token as used
        reset_tokens.update_one(
            {"token_hash": token_hash},
            {"$set": {"used": True, "used_at": datetime.utcnow()}}
        )
        
        # Log activity
        activity_logs.log_activity(
            user_id=token_data["user_id"],
            user_email=token_data["email"],
            action="password_reset_completed",
            resource="auth"
        )
        
        logger.info(f"Password reset successful for: {token_data['email']}")
        
        return {
            "message": "Password has been reset successfully. Please sign in with your new password.",
            "success": True
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Password reset confirmation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to reset password")
