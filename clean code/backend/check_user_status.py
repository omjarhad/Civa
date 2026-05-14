"""
Check and update user status in MongoDB
"""
from app.services.mongodb_users import mongodb_user_service

def check_user(email):
    user = mongodb_user_service.get_user_by_email(email)
    if user:
        print(f"User: {email}")
        print(f"Status: {user.get('status')}")
        print(f"Role: {user.get('role')}")
        print(f"Force logout after: {user.get('force_logout_after')}")
        return user
    else:
        print(f"User {email} not found")
        return None

def activate_user(email):
    user = mongodb_user_service.get_user_by_email(email)
    if user:
        mongodb_user_service.update_user(user['id'], {
            "status": "active",
            "force_logout_after": None
        })
        print(f"✅ User {email} activated")
    else:
        print(f"❌ User {email} not found")

if __name__ == "__main__":
    email = "deepthinkerr45@gmail.com"
    
    print("Current status:")
    check_user(email)
    
    print("\nActivating user...")
    activate_user(email)
    
    print("\nNew status:")
    check_user(email)
