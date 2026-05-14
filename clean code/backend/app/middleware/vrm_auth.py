"""
VRM Authentication Middleware
Only VRM users can access VRM routes
"""

from fastapi import HTTPException, Depends, Header
from typing import Optional
import jwt
from app.config import settings
import logging

logger = logging.getLogger(__name__)

async def require_vrm(authorization: Optional[str] = Header(None)) -> dict:
    """Require VRM role for access"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        token = authorization.replace("Bearer ", "")
        payload = mongodb_user_service.verify_token(token)
        
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        
        # Check if user is VRM
        if payload.get('role') != 'vrm':
            raise HTTPException(status_code=403, detail="VRM access required")
        
        return payload
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"VRM auth error: {str(e)}")
        raise HTTPException(status_code=401, detail="Authentication failed")
