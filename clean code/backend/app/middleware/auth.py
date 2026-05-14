"""
Authentication middleware for role-based access control
"""

from fastapi import HTTPException, Header
from typing import Optional
import jwt
from app.config import settings

def decode_token(authorization: Optional[str] = Header(None)) -> dict:
    """Decode JWT token from Authorization header"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    try:
        # Remove 'Bearer ' prefix if present
        token = authorization.replace("Bearer ", "")
        
        # Decode JWT token
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    """Get current user from JWT token"""
    payload = decode_token(authorization)
    return payload

def require_admin(authorization: Optional[str] = Header(None)) -> dict:
    """Require user to be admin or super_admin"""
    user = get_current_user(authorization)
    role = user.get('role', 'user')
    
    if role not in ['admin', 'super_admin']:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return user

def require_super_admin(authorization: Optional[str] = Header(None)) -> dict:
    """Require user to be super_admin"""
    user = get_current_user(authorization)
    role = user.get('role', 'user')
    
    if role != 'super_admin':
        raise HTTPException(status_code=403, detail="Super admin access required")
    
    return user
