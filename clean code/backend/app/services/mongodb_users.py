"""
MongoDB User Service - replaces Supabase auth
"""

from datetime import datetime, timedelta
from typing import Optional, Dict
import bcrypt
import jwt
from app.config import settings
from app.database.mongodb import get_database, USERS_COLLECTION
import uuid

class MongoDBUserService:
    def __init__(self):
        self.db = get_database()
        self.users = self.db[USERS_COLLECTION]
        self._ensure_indexes()
    
    def _ensure_indexes(self):
        """Create indexes for better performance"""
        # Basic indexes
        self.users.create_index("email", unique=True)
        self.users.create_index("status")
        self.users.create_index("role")
        
        # Compound indexes for common queries
        self.users.create_index([("status", 1), ("role", 1)])  # Admin user listing
        self.users.create_index([("email", 1), ("status", 1)])  # Login queries
        self.users.create_index([("created_at", -1)])  # Sort by creation date
        self.users.create_index([("last_login", -1)])  # Sort by last login
        
        # Text index for search
        self.users.create_index([("email", "text")])  # Full-text search on email
    
    def hash_password(self, password: str) -> str:
        """Hash password using bcrypt"""
        return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    
    def verify_password(self, password: str, hashed: str) -> bool:
        """Verify password against hash"""
        return bcrypt.checkpw(password.encode(), hashed.encode())
    
    def create_user(self, email: str, password: str, **kwargs) -> Dict:
        """Create a new user"""
        # Check if user exists
        existing = self.users.find_one({"email": email})
        if existing:
            raise ValueError("User already exists")
        
        # Check if this is the first user (make them super admin)
        user_count = self.users.count_documents({})
        role = "super_admin" if user_count == 0 else kwargs.get("role", "user")
        
        user = {
            "id": str(uuid.uuid4()),
            "email": email,
            "password_hash": self.hash_password(password),
            "role": role,
            "status": kwargs.get("status", "active"),
            "created_at": datetime.utcnow(),
            "last_login": None,
            "document_count": 0,
            "storage_used": 0,
            "allowed_agents": ["iso_standards", "document_first", "audit_buddy", "training", "vault"],
            "email_verified": kwargs.get("email_verified", False),
            "metadata": kwargs.get("metadata", {}),
            # Subscription fields
            "subscription_status": "trial",  # trial, active, expired, cancelled
            "trial_ends_at": datetime.utcnow() + timedelta(days=14),  # 14 day trial
            "subscription_plan": None,  # Will store selected agents
            "subscription_started_at": None,
            "subscription_ends_at": None,
            "last_payment_date": None,
            "payment_method": None
        }
        
        self.users.insert_one(user)
        user.pop('password_hash')  # Don't return password hash
        user.pop('_id', None)  # Remove MongoDB ObjectId
        return user
    
    def authenticate(self, email: str, password: str) -> Optional[Dict]:
        """Authenticate user and return user data"""
        user = self.users.find_one({"email": email})
        
        if not user:
            return None
        
        if not self.verify_password(password, user['password_hash']):
            return None
        
        # Check if user is active
        if user.get('status') != 'active':
            raise ValueError(f"Account is {user.get('status')}")
        
        # Update last login
        self.users.update_one(
            {"_id": user['_id']},
            {"$set": {"last_login": datetime.utcnow()}}
        )
        
        user.pop('password_hash')
        user.pop('_id', None)  # Remove MongoDB ObjectId
        return user
    
    def generate_token(self, user: Dict) -> str:
        """Generate JWT token"""
        now = datetime.utcnow()
        payload = {
            'user_id': user['id'],
            'email': user['email'],
            'role': user['role'],
            'iat': now,  # Issued at
            'exp': now + timedelta(days=7)  # Expires in 7 days
        }
        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    
    def verify_token(self, token: str) -> Optional[Dict]:
        """Verify JWT token and return payload"""
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def get_user_by_email(self, email: str) -> Optional[Dict]:
        """Get user by email"""
        user = self.users.find_one({"email": email})
        if user:
            user.pop('password_hash', None)
            user.pop('_id', None)  # Remove MongoDB ObjectId
        return user
    
    def get_user_by_id(self, user_id: str) -> Optional[Dict]:
        """Get user by ID"""
        user = self.users.find_one({"id": user_id})
        if user:
            user.pop('password_hash', None)
            user.pop('_id', None)  # Remove MongoDB ObjectId
        return user
    
    def update_user(self, user_id: str, updates: Dict) -> bool:
        """Update user"""
        result = self.users.update_one(
            {"id": user_id},
            {"$set": updates}
        )
        return result.modified_count > 0
    
    def update_user_role(self, email: str, new_role: str) -> bool:
        """Update user role by email"""
        result = self.users.update_one(
            {"email": email},
            {"$set": {"role": new_role}}
        )
        return result.modified_count > 0
    
    def delete_user(self, user_id: str) -> bool:
        """Delete user (soft delete - set status to inactive)"""
        return self.update_user(user_id, {"status": "inactive"})
    
    def get_all_users(self, skip: int = 0, limit: int = 100, **filters) -> list:
        """Get all users with pagination"""
        query = {}
        if filters.get('role'):
            query['role'] = filters['role']
        if filters.get('status'):
            query['status'] = filters['status']
        if filters.get('search'):
            query['email'] = {'$regex': filters['search'], '$options': 'i'}
        
        users = list(self.users.find(query).skip(skip).limit(limit))
        for user in users:
            user.pop('password_hash', None)
            user.pop('_id', None)  # Remove MongoDB ObjectId
        return users
    
    def count_users(self, **filters) -> int:
        """Count users with filters"""
        query = {}
        if filters.get('role'):
            query['role'] = filters['role']
        if filters.get('status'):
            query['status'] = filters['status']
        return self.users.count_documents(query)

# Global instance
mongodb_user_service = MongoDBUserService()
