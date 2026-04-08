from fastapi import APIRouter, HTTPException, Depends, Query, Header
from app.models.admin import (
    UserInfo, UserListResponse, UpdateUserRequest, 
    SystemStats, ActivityLog, ActivityLogResponse,
    UserRole, UserStatus
)
from app.middleware.auth import require_super_admin
from app.services.mongodb_users import mongodb_user_service as users_db
from app.database import activity_logs
from typing import Optional
import logging
import jwt
from datetime import datetime, timedelta
from pydantic import BaseModel, EmailStr
from app.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str

class AdminLoginResponse(BaseModel):
    token: str
    email: str
    role: str

@router.post("/login", response_model=AdminLoginResponse)
async def admin_login(request: AdminLoginRequest):
    """
    Admin login endpoint - separate from regular user login
    Only super_admin users can login here
    """
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        # Authenticate using MongoDB service
        user = mongodb_user_service.authenticate(request.email, request.password)
        
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Check if user is super admin
        if user.get('role') != 'super_admin':
            raise HTTPException(status_code=403, detail="Access denied. Super admin only.")
        
        # Generate JWT token
        token = mongodb_user_service.generate_token(user)
        
        # Log activity
        activity_logs.log_activity(
            user_id=user['id'],
            user_email=user['email'],
            action="admin_login",
            resource="admin_panel"
        )
        
        logger.info(f"Admin login successful: {request.email}")
        
        return AdminLoginResponse(
            token=token,
            email=user['email'],
            role=user['role']
        )
        
    except ValueError as e:
        # Account suspended or inactive
        raise HTTPException(status_code=403, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Admin login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Login failed")

@router.get("/verify")
async def verify_admin(authorization: Optional[str] = Header(None)):
    """Verify admin token"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        if not authorization:
            raise HTTPException(status_code=401, detail="No token provided")
        
        token = authorization.replace("Bearer ", "")
        payload = mongodb_user_service.verify_token(token)
        
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        
        # Check if user is super admin
        if payload.get('role') != 'super_admin':
            raise HTTPException(status_code=403, detail="Not a super admin")
        
        return {"valid": True, "email": payload.get('email'), "role": payload.get('role')}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Token verification error: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception as e:
        logger.error(f"Token verification error: {str(e)}")
        raise HTTPException(status_code=401, detail="Verification failed")

@router.get("/users", response_model=UserListResponse)
async def get_all_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    role: Optional[UserRole] = None,
    status: Optional[UserStatus] = None,
    search: Optional[str] = None,
    current_user: dict = Depends(require_super_admin)
):
    """
    Get all users with pagination and filtering
    Only accessible by super admin
    """
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        # Get all users from MongoDB
        all_users = mongodb_user_service.get_all_users()
        
        # Apply filters
        filtered_users = []
        for user in all_users:
            # Role filter
            if role and user.get('role') != role:
                continue
            # Status filter
            if status and user.get('status') != status:
                continue
            # Search filter
            if search and search.lower() not in user.get('email', '').lower():
                continue
            
            filtered_users.append(UserInfo(
                id=user['id'],
                email=user['email'],
                role=user.get('role', 'user'),
                status=user.get('status', 'active'),
                created_at=user.get('created_at'),
                last_login=user.get('last_login'),
                document_count=user.get('document_count', 0),
                storage_used=user.get('storage_used', 0),
                allowed_agents=user.get('allowed_agents', ["iso_standards", "document_first", "audit_buddy", "training", "vault"]),
                subscription_status=user.get('subscription_status', 'trial'),
                trial_ends_at=user.get('trial_ends_at'),
                subscription_plan=user.get('subscription_plan'),
                subscription_price=user.get('subscription_price'),
                subscription_started_at=user.get('subscription_started_at'),
                subscription_ends_at=user.get('subscription_ends_at')
            ))
        
        # Pagination
        start = (page - 1) * page_size
        end = start + page_size
        paginated_users = filtered_users[start:end]
        
        return UserListResponse(
            users=paginated_users,
            total=len(filtered_users),
            page=page,
            page_size=page_size
        )
        
    except Exception as e:
        logger.error(f"Error fetching users: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching users: {str(e)}")

@router.get("/users/{user_id}", response_model=UserInfo)
async def get_user(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Get specific user details"""
    try:
        user = users_db.get_user_by_id(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return UserInfo(
            id=user['id'],
            email=user['email'],
            role=user.get('role', 'user'),
            status=user.get('status', 'active'),
            created_at=user.get('created_at'),
            last_login=user.get('last_login'),
            document_count=user.get('document_count', 0),
            storage_used=user.get('storage_used', 0),
            allowed_agents=user.get('allowed_agents', ["iso_standards", "document_first", "audit_buddy", "training", "vault"])
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching user: {str(e)}")

@router.patch("/users/{user_id}")
async def update_user(
    user_id: str,
    request: UpdateUserRequest,
    current_user: dict = Depends(require_super_admin)
):
    """Update user role, status, or agent access"""
    try:
        user = users_db.get_user_by_id(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Prepare updates
        updates = {}
        if request.role:
            updates['role'] = request.role
        if request.status:
            updates['status'] = request.status
        if request.allowed_agents is not None:
            updates['allowed_agents'] = request.allowed_agents
        
        # Update user
        updated_user = users_db.update_user(user_id, updates)
        
        logger.info(f"Updated user {user_id}: {updates}")
        
        return {
            "message": "User updated successfully",
            "user_id": user_id,
            "updates": updates
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating user: {str(e)}")

@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Delete user (soft delete - set status to inactive)"""
    try:
        user = users_db.get_user_by_id(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Prevent deleting yourself
        if user_id == current_user.get('user_id'):
            raise HTTPException(status_code=400, detail="Cannot delete yourself")
        
        # Soft delete
        users_db.delete_user(user_id)
        
        logger.info(f"Deleted user {user_id}")
        
        return {
            "message": "User deleted successfully",
            "user_id": user_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting user: {str(e)}")

@router.get("/stats", response_model=SystemStats)
async def get_system_stats(current_user: dict = Depends(require_super_admin)):
    """Get system-wide statistics"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        from app.services.rag_service import rag_service
        
        # Get users from MongoDB
        users = mongodb_user_service.get_all_users()
        
        total_users = len(users)
        active_users = sum(1 for u in users if u.get('status') == 'active')
        suspended_users = sum(1 for u in users if u.get('status') == 'suspended')
        super_admins = sum(1 for u in users if u.get('role') == 'super_admin')
        
        # Calculate totals
        total_documents = sum(u.get('document_count', 0) for u in users)
        total_storage = sum(u.get('storage_used', 0) for u in users)
        
        # Get RAG stats from ChromaDB
        rag_stats = await rag_service.get_stats()
        total_rag_chunks = rag_stats.get('total_chunks', 0)
        
        return SystemStats(
            total_users=total_users,
            active_users=active_users,
            suspended_users=suspended_users,
            super_admins=super_admins,
            total_documents=total_documents,
            total_storage_mb=total_storage / (1024 * 1024),  # Convert to MB
            total_rag_chunks=total_rag_chunks,
            total_chats=0,  # TODO: Implement
            total_quizzes=0  # TODO: Implement
        )
        
    except Exception as e:
        logger.error(f"Error fetching stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching stats: {str(e)}")

@router.get("/activity", response_model=ActivityLogResponse)
async def get_activity_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    user_id: Optional[str] = None,
    action: Optional[str] = None,
    current_user: dict = Depends(require_super_admin)
):
    """Get system activity logs"""
    try:
        # TODO: Implement actual activity logging
        return ActivityLogResponse(
            logs=[],
            total=0,
            page=page,
            page_size=page_size
        )
        
    except Exception as e:
        logger.error(f"Error fetching activity logs: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching activity logs: {str(e)}")

@router.post("/users/{user_id}/suspend")
async def suspend_user(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Suspend a user and force logout"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        from datetime import datetime
        
        # Update user status and add force_logout timestamp
        mongodb_user_service.update_user(user_id, {
            "status": "suspended",
            "force_logout_after": datetime.utcnow()
        })
        
        logger.info(f"User {user_id} suspended by admin")
        
        return {
            "message": "User suspended successfully. They will be logged out immediately.",
            "user_id": user_id
        }
    except Exception as e:
        logger.error(f"Error suspending user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error suspending user: {str(e)}")

@router.post("/users/{user_id}/activate")
async def activate_user(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Activate a suspended user"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        # Update user status and remove force_logout timestamp
        mongodb_user_service.update_user(user_id, {
            "status": "active",
            "force_logout_after": None
        })
        
        logger.info(f"User {user_id} activated by admin")
        
        return {
            "message": "User activated successfully",
            "user_id": user_id
        }
    except Exception as e:
        logger.error(f"Error activating user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error activating user: {str(e)}")

class UpdateAgentsRequest(BaseModel):
    allowed_agents: list[str]

@router.post("/users/{user_id}/agents")
async def update_user_agents(
    user_id: str,
    request: UpdateAgentsRequest,
    current_user: dict = Depends(require_super_admin)
):
    """Update allowed agents for a user"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        # Validate agents
        valid_agents = ["iso_standards", "document_first", "audit_buddy", "training", "vault"]
        for agent in request.allowed_agents:
            if agent not in valid_agents:
                raise HTTPException(status_code=400, detail=f"Invalid agent: {agent}")
        
        # Update user agents
        mongodb_user_service.update_user(user_id, {
            "allowed_agents": request.allowed_agents
        })
        
        logger.info(f"Updated agents for user {user_id}: {request.allowed_agents}")
        
        return {
            "message": "User agents updated successfully",
            "user_id": user_id,
            "allowed_agents": request.allowed_agents
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating user agents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating user agents: {str(e)}")

@router.post("/users/{user_id}/make-admin")
async def make_super_admin(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Promote user to super admin"""
    return await update_user(user_id, UpdateUserRequest(role=UserRole.SUPER_ADMIN), current_user)

@router.post("/users/{user_id}/force-logout")
async def force_logout_user(
    user_id: str,
    current_user: dict = Depends(require_super_admin)
):
    """Force logout a user by setting force_logout_after timestamp"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        from datetime import datetime
        
        # Set force_logout_after to current time
        mongodb_user_service.update_user(user_id, {
            "force_logout_after": datetime.utcnow()
        })
        
        logger.info(f"Force logout set for user {user_id}")
        
        return {
            "message": "User will be logged out on next request",
            "user_id": user_id
        }
    except Exception as e:
        logger.error(f"Error forcing logout: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error forcing logout: {str(e)}")

@router.post("/sync-user")
async def sync_user(email: str):
    """Sync user to local database (called on login)"""
    try:
        # Get or create user in local database
        user = users_db.get_or_create_user(email)
        
        return {
            "message": "User synced successfully",
            "user": user
        }
    except Exception as e:
        logger.error(f"Error syncing user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error syncing user: {str(e)}")
