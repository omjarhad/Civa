from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    SUPER_ADMIN = "super_admin"
    VRM = "vrm"  # Verification Review Manager
    USER = "user"

class UserStatus(str, Enum):
    ACTIVE = "active"
    SUSPENDED = "suspended"
    INACTIVE = "inactive"

class UserInfo(BaseModel):
    id: str
    email: EmailStr
    role: UserRole
    status: UserStatus
    created_at: datetime
    last_login: Optional[datetime] = None
    document_count: int = 0
    storage_used: int = 0
    allowed_agents: List[str] = ["iso_standards", "document_first", "audit_buddy", "training", "vault"]
    # Subscription fields
    subscription_status: str = "trial"
    trial_ends_at: Optional[datetime] = None
    subscription_plan: Optional[List[str]] = None
    subscription_price: Optional[float] = None
    subscription_started_at: Optional[datetime] = None
    subscription_ends_at: Optional[datetime] = None

class UserListResponse(BaseModel):
    users: List[UserInfo]
    total: int
    page: int
    page_size: int

class UpdateUserRequest(BaseModel):
    role: Optional[UserRole] = None
    status: Optional[UserStatus] = None
    allowed_agents: Optional[List[str]] = None

class SystemStats(BaseModel):
    total_users: int
    active_users: int
    suspended_users: int
    super_admins: int
    total_documents: int
    total_storage_mb: float
    total_rag_chunks: int
    total_chats: int
    total_quizzes: int

class ActivityLog(BaseModel):
    id: str
    user_id: str
    user_email: str
    action: str
    resource: str
    timestamp: datetime
    ip_address: Optional[str] = None
    details: Optional[dict] = None

class ActivityLogResponse(BaseModel):
    logs: List[ActivityLog]
    total: int
    page: int
    page_size: int
