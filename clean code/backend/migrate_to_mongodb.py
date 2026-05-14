"""
Migrate existing data to MongoDB
"""

import json
import os
from app.services.mongodb_users import mongodb_user_service

def migrate_users():
    """Migrate users from JSON to MongoDB"""
    print("="*60)
    print("🔄 Migrating Users to MongoDB")
    print("="*60)
    print()
    
    # Check if JSON file exists
    if not os.path.exists("users_db.json"):
        print("⚠️  No users_db.json found. Starting fresh!")
        return
    
    # Load JSON data
    with open("users_db.json", 'r') as f:
        data = json.load(f)
    
    users = data.get("users", [])
    print(f"📊 Found {len(users)} users in JSON")
    print()
    
    migrated = 0
    skipped = 0
    
    for user in users:
        try:
            # Check if user already exists in MongoDB
            existing = mongodb_user_service.get_user_by_email(user['email'])
            if existing:
                print(f"⏭️  {user['email']} - Already in MongoDB")
                skipped += 1
                continue
            
            # Create user in MongoDB
            # Note: We can't migrate passwords from Supabase, so set a default
            # Force status to 'active' for all migrated users
            mongodb_user_service.users.insert_one({
                "id": user['id'],
                "email": user['email'],
                "password_hash": mongodb_user_service.hash_password("ChangeMe123!"),  # Default password
                "role": user.get('role', 'user'),
                "status": "active",  # Force active status
                "created_at": user.get('created_at'),
                "last_login": user.get('last_login'),
                "document_count": user.get('document_count', 0),
                "storage_used": user.get('storage_used', 0),
                "allowed_agents": user.get('allowed_agents', ["iso_standards", "document_first", "audit_buddy", "training", "vault"]),
                "email_verified": True,
                "metadata": {"migrated_from_supabase": True, "oauth_provider": "google"}
            })
            
            print(f"✅ {user['email']} - Migrated (password: ChangeMe123!, status: active)")
            migrated += 1
            
        except Exception as e:
            print(f"❌ {user['email']} - Error: {str(e)}")
    
    print()
    print("="*60)
    print(f"✅ Migration Complete!")
    print(f"📊 Migrated: {migrated} users")
    print(f"⏭️  Skipped: {skipped} users")
    print("="*60)
    print()
    print("⚠️  IMPORTANT: All migrated users have password: ChangeMe123!")
    print("   Users should reset their passwords on first login.")
    print()

if __name__ == "__main__":
    migrate_users()
