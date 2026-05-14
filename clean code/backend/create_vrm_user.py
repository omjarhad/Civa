"""
Create VRM (Verification Review Manager) user
Usage: python create_vrm_user.py <email> <password>
"""

import sys
from app.services.mongodb_users import mongodb_user_service

def create_vrm_user(email: str, password: str):
    """Create a VRM user"""
    try:
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="vrm",
            status="active"
        )
        
        print(f"✅ VRM user created successfully!")
        print(f"   Email: {email}")
        print(f"   Role: vrm")
        print(f"\nVRM can now login at: http://localhost:8080/vrm")
        
    except ValueError as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python create_vrm_user.py <email> <password>")
        print("\nExample:")
        print("  python create_vrm_user.py vrm@example.com SecurePass123")
        sys.exit(1)
    
    email = sys.argv[1]
    password = sys.argv[2]
    
    create_vrm_user(email, password)
