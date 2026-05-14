"""
Middleware to check user status on every request
"""

from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from app.services.mongodb_users import mongodb_user_service as users_db
import logging

logger = logging.getLogger(__name__)

class UserStatusMiddleware(BaseHTTPMiddleware):
    """Check if user is suspended or inactive on every request"""
    
    async def dispatch(self, request: Request, call_next):
        # Skip check for public endpoints
        public_paths = [
            "/api/auth",
            "/api/user/sync",
            "/api/admin/login",
            "/api/admin/verify",
            "/docs",
            "/openapi.json",
            "/",
        ]
        
        # Check if path is public
        path = request.url.path
        if any(path.startswith(public) for public in public_paths):
            return await call_next(request)
        
        # Get user email from request (you'll need to extract from token)
        # For now, we'll add a header check
        user_email = request.headers.get("X-User-Email")
        
        if user_email:
            try:
                user = users_db.get_user_by_email(user_email)
                
                if user:
                    # Check if user is suspended or inactive
                    if user.get('status') == 'suspended':
                        raise HTTPException(
                            status_code=403,
                            detail="Your account has been suspended. Please contact support."
                        )
                    
                    if user.get('status') == 'inactive':
                        raise HTTPException(
                            status_code=403,
                            detail="Your account is inactive. Please contact support."
                        )
            except HTTPException:
                raise
            except Exception as e:
                logger.error(f"Error checking user status: {str(e)}")
        
        response = await call_next(request)
        return response
