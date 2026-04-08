"""
User Profile Models
"""

from pydantic import BaseModel, EmailStr
from typing import Optional

class ProfileUpdateRequest(BaseModel):
    """Request model for updating user profile"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    # Email is read-only, cannot be updated

class ProfileResponse(BaseModel):
    """Response model for user profile"""
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: str
    status: str
    created_at: str
    last_login: Optional[str] = None

class ProfileUpdateResponse(BaseModel):
    """Response model for profile update"""
    success: bool
    message: str
    profile: Optional[ProfileResponse] = None