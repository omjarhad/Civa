"""
Auto-create MongoDB Super Admin User
Creates admin@civa.com with a default password
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def create_default_admin():
    print("="*60)
    print("🔐 Creating Default Super Admin Account")
    print("="*60)
    
    # Default credentials
    email = "admin@civa.com"
    password = "Admin@123"
    
    try:
        print("\n🔄 Connecting to MongoDB Atlas...")
        
        # Check if user already exists
        existing_user = mongodb_user_service.get_user_by_email(email)
        
        if existing_user:
            print(f"\n✅ Admin user already exists!")
            print(f"📧 Email: {email}")
            print(f"👑 Role: {existing_user.get('role', 'user')}")
            
            if existing_user.get('role') != 'super_admin':
                print(f"\n🔄 Updating to super_admin...")
                mongodb_user_service.update_user_role(email, "super_admin")
                print(f"✅ Updated to super_admin!")
            
            print(f"\n" + "="*60)
            print(f"Login Credentials:")
            print(f"  Email: {email}")
            print(f"  Password: {password}")
            print(f"="*60)
            return
        
        # Create new super admin
        print(f"\n🔄 Creating super admin: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="super_admin",
            status="active",
            subscription_status="active",
            metadata={
                "created_by": "auto_setup",
                "first_name": "Admin",
                "last_name": "User"
            }
        )
        
        print(f"\n✅ Super admin created successfully!")
        print(f"\n" + "="*60)
        print(f"Login Credentials:")
        print(f"  Email: {email}")
        print(f"  Password: {password}")
        print(f"="*60)
        print(f"\n🆔 User ID: {user['id']}")
        print(f"👑 Role: super_admin")
        print(f"🎯 Access: All features")
        print()
        print("="*60)
        print("You can now login at:")
        print("  Frontend: http://localhost:5173/auth")
        print("  Admin Panel: http://localhost:5173/admin")
        print("  API Docs: http://localhost:8000/docs")
        print("="*60)
        print("\n⚠️  IMPORTANT: Change the password after first login!")
        
    except Exception as e:
        print(f"\n❌ Error creating super admin: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    create_default_admin()
