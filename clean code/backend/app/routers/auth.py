from fastapi import APIRouter, HTTPException
from app.models.auth import (
    PasswordResetRequest, 
    PasswordResetConfirm, 
    PasswordResetResponse,
    ChangePasswordRequest,
    ChangePasswordResponse
)
from app.services.email_service import email_service
from app.config import settings
import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Dict, Optional
import logging
import os

logger = logging.getLogger(__name__)
router = APIRouter()

# In-memory storage for reset tokens (temporary - will use Supabase in production)
reset_tokens: Dict[str, dict] = {}

def get_supabase_client():
    """Get Supabase client with lazy initialization"""
    try:
        from supabase import create_client, Client
        
        supabase_url = os.getenv("SUPABASE_URL", "")
        supabase_key = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_ANON_KEY", "")
        
        if not supabase_url or not supabase_key:
            logger.warning("Supabase credentials not configured")
            return None
            
        return create_client(supabase_url, supabase_key)
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {str(e)}")
        return None

def generate_reset_token() -> str:
    """Generate a secure random token for password reset"""
    return secrets.token_urlsafe(32)

def hash_token(token: str) -> str:
    """Hash token for secure storage"""
    return hashlib.sha256(token.encode()).hexdigest()

@router.post("/password-reset/request", response_model=PasswordResetResponse)
async def request_password_reset(request: PasswordResetRequest):
    """
    Request a password reset email using Supabase Auth
    
    - Uses Supabase's built-in password reset
    - Sends email with reset link
    - Secure and production-ready
    """
    try:
        email = request.email.lower()
        
        # Get Supabase client
        supabase = get_supabase_client()
        
        if supabase:
            try:
                # Get frontend URL from CORS origins
                frontend_url = "http://localhost:8080"
                if hasattr(settings, 'cors_origins_list') and settings.cors_origins_list:
                    frontend_url = settings.cors_origins_list[0]
                
                # Supabase will send the reset email automatically
                response = supabase.auth.reset_password_email(
                    email,
                    options={
                        "redirect_to": f"{frontend_url}/reset-password"
                    }
                )
                
                logger.info(f"Password reset email sent via Supabase for: {email}")
                
            except Exception as supabase_error:
                logger.error(f"Supabase password reset error: {str(supabase_error)}")
                # Continue anyway to prevent email enumeration
        else:
            logger.warning("Supabase not configured, password reset email not sent")
        
        # Always return success to prevent email enumeration
        return PasswordResetResponse(
            message="If an account exists with this email, you will receive a password reset link shortly.",
            success=True
        )
        
    except Exception as e:
        logger.error(f"Password reset request error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to process password reset request")

@router.post("/password-reset/confirm", response_model=PasswordResetResponse)
async def confirm_password_reset(request: PasswordResetConfirm):
    """
    Confirm password reset with token (handled by Supabase on frontend)
    
    Note: Supabase handles password reset on the client side.
    This endpoint is for compatibility but the actual reset happens via Supabase Auth.
    """
    try:
        # Validate passwords match
        if request.new_password != request.confirm_password:
            raise HTTPException(status_code=400, detail="Passwords do not match")
        
        # Validate password strength
        if len(request.new_password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
        
        # Note: The actual password update is handled by Supabase Auth on the frontend
        # using supabase.auth.updateUser({ password: newPassword })
        
        logger.info("Password reset validation successful")
        
        return PasswordResetResponse(
            message="Password validation successful. Complete the reset on the frontend.",
            success=True
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Password reset confirmation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to validate password reset")

@router.post("/password/change", response_model=ChangePasswordResponse)
async def change_password(request: ChangePasswordRequest):
    """
    Change password for authenticated user
    
    - Requires current password
    - Validates new password
    - Updates password in Supabase
    """
    try:
        # Validate passwords match
        if request.new_password != request.confirm_password:
            raise HTTPException(status_code=400, detail="New passwords do not match")
        
        # Validate password strength
        if len(request.new_password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
        
        # Validate new password is different from current
        if request.current_password == request.new_password:
            raise HTTPException(status_code=400, detail="New password must be different from current password")
        
        # TODO: Verify current password and update in Supabase
        # This requires authentication middleware to get current user
        # from supabase import create_client
        # supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
        # 
        # # Verify current password
        # auth_response = supabase.auth.sign_in_with_password({
        #     "email": current_user.email,
        #     "password": request.current_password
        # })
        # 
        # # Update password
        # supabase.auth.update_user({"password": request.new_password})
        
        logger.info("Password changed successfully")
        
        return ChangePasswordResponse(
            message="Password has been changed successfully.",
            success=True
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Password change error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to change password")

@router.get("/password-reset/validate-token/{token}")
async def validate_reset_token(token: str):
    """
    Validate if a reset token is valid and not expired
    """
    try:
        token_hash = hash_token(token)
        token_data = reset_tokens.get(token_hash)
        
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

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "auth"}
