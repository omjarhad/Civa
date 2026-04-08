"""
Activate user and set password
"""
from app.services.mongodb_users import mongodb_user_service

def activate_user(email: str, new_password: str = "ChangeMe123!"):
    """Activate a user and set their password"""
    print("="*60)
    print("🔧 User Activation Tool")
    print("="*60)
    print()
    
    # Get user
    user = mongodb_user_service.get_user_by_email(email)
    
    if not user:
        print(f"❌ User {email} not found in MongoDB")
        print("   Run migration first: python migrate_to_mongodb.py")
        return
    
    # Update user status and password
    mongodb_user_service.users.update_one(
        {"email": email},
        {
            "$set": {
                "status": "active",
                "password_hash": mongodb_user_service.hash_password(new_password)
            }
        }
    )
    
    print(f"✅ User activated: {email}")
    print(f"🔑 Password set to: {new_password}")
    print()
    print("="*60)
    print("You can now login with these credentials!")
    print("="*60)

if __name__ == "__main__":
    # Activate the user
    activate_user("deepthinkerr45@gmail.com", "ChangeMe123!")
