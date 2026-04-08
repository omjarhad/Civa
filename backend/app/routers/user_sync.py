"""
User sync endpoint - called after successful login to sync user with admin database
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from app.services.mongodb_users import mongodb_user_service as users_db
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

class UserSyncRequest(BaseModel):
    email: EmailStr
    user_id: str

@router.post("/sync")
async def sync_user(request: UserSyncRequest):
    """
    Sync user with admin database after login
    First user becomes super_admin automatically
    """
    try:
        # Get or create user in admin database
        user = users_db.get_or_create_user(request.email)
        
        # Update last login
        users_db.update_last_login(user['id'])
        
        logger.info(f"User synced: {request.email} (role: {user['role']})")
        
        return {
            "success": True,
            "user": {
                "id": user['id'],
                "email": user['email'],
                "role": user['role'],
                "status": user['status'],
                "allowed_agents": user.get('allowed_agents', ["iso_standards", "document_first", "audit_buddy", "training", "vault"])
            }
        }
        
    except Exception as e:
        logger.error(f"Error syncing user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error syncing user: {str(e)}")

@router.get("/me")
async def get_current_user_info(email: str):
    """Get current user info from admin database"""
    try:
        user = users_db.get_user_by_email(email)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {
            "id": user['id'],
            "email": user['email'],
            "role": user['role'],
            "status": user['status'],
            "is_super_admin": user['role'] == 'super_admin',
            "allowed_agents": user.get('allowed_agents', ["iso_standards", "document_first", "audit_buddy", "training", "vault"])
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting user info: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting user info: {str(e)}")
