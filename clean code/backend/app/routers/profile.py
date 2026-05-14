"""
User Profile Router
Handles user profile management
"""

from fastapi import APIRouter, HTTPException, Depends
from app.models.profile import ProfileUpdateRequest, ProfileResponse, ProfileUpdateResponse
from app.middleware.auth import get_current_user
from app.services.mongodb_users import mongodb_user_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/me", response_model=ProfileResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get current user's profile"""
    try:
        user = mongodb_user_service.get_user_by_email(current_user.get('email'))
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return ProfileResponse(
            email=user['email'],
            first_name=user.get('first_name'),
            last_name=user.get('last_name'),
            role=user.get('role', 'user'),
            status=user.get('status', 'active'),
            created_at=user.get('created_at', '').isoformat() if user.get('created_at') else '',
            last_login=user.get('last_login', '').isoformat() if user.get('last_login') else None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get profile")

@router.put("/me", response_model=ProfileUpdateResponse)
async def update_profile(
    profile_data: ProfileUpdateRequest,
    current_user: dict = Depends(get_current_user)
):
    """Update current user's profile"""
    try:
        user_id = current_user.get('user_id')
        email = current_user.get('email')
        
        if not user_id:
            raise HTTPException(status_code=400, detail="Invalid user session")
        
        # Prepare update data
        updates = {}
        if profile_data.first_name is not None:
            updates['first_name'] = profile_data.first_name.strip()
        if profile_data.last_name is not None:
            updates['last_name'] = profile_data.last_name.strip()
        
        if not updates:
            raise HTTPException(status_code=400, detail="No valid fields to update")
        
        # Update user
        success = mongodb_user_service.update_user(user_id, updates)
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update profile")
        
        # Get updated user
        updated_user = mongodb_user_service.get_user_by_email(email)
        
        if not updated_user:
            raise HTTPException(status_code=404, detail="User not found after update")
        
        profile_response = ProfileResponse(
            email=updated_user['email'],
            first_name=updated_user.get('first_name'),
            last_name=updated_user.get('last_name'),
            role=updated_user.get('role', 'user'),
            status=updated_user.get('status', 'active'),
            created_at=updated_user.get('created_at', '').isoformat() if updated_user.get('created_at') else '',
            last_login=updated_user.get('last_login', '').isoformat() if updated_user.get('last_login') else None
        )
        
        logger.info(f"Profile updated successfully for user: {email}")
        
        return ProfileUpdateResponse(
            success=True,
            message="Profile updated successfully",
            profile=profile_response
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update profile")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "profile"}