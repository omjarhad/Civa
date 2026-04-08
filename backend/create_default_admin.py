"""
Create Default MongoDB Super Admin User
Creates a default admin account automatically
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
    print("🔐 Creating Default MongoDB Super Admin")
    print("="*60)
    
    # Default admin credentials
    email = "admin@civa.com"
    password = "admin123"  # Change this in production!
    
    try:
        print(f"\n🔄 Connecting to MongoDB...")
        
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
            
            print(f"\n🔑 Login Credentials:")
            print(f"   Email: {email}")
            print(f"   Password: {password}")
            return
        
        # Create new super admin
        print(f"\n🔄 Creating super admin: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="super_admin",
            status="active",
            subscription_status="active",
            metadata={"created_by": "default_admin_script"}
        )
        
        print(f"\n✅ Super admin created successfully!")
        print(f"📧 Email: {email}")
        print(f"🆔 User ID: {user['id']}")
        print(f"👑 Role: super_admin")
        print(f"🎯 Access: All agents")
        
        print(f"\n🔑 Login Credentials:")
        print(f"   Email: {email}")
        print(f"   Password: {password}")
        
        print(f"\n🌐 Access URLs:")
        print(f"   Admin Panel: http://localhost:5173/admin")
        print(f"   Main App: http://localhost:5173/auth")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ Error creating super admin: {e}")
        import traceback
        traceback.print_exc()
        print("\nMake sure:")
        print("  1. MongoDB is running")
        print("  2. .env file has correct MONGODB_URL")

if __name__ == "__main__":
    create_default_admin()