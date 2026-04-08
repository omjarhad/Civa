"""
Create MongoDB Super Admin User
Run this script to create the first super admin account in MongoDB
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv
import getpass

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service
from app.config import settings

load_dotenv()

def create_super_admin():
    print("="*60)
    print("🔐 Create MongoDB Super Admin Account")
    print("="*60)
    print()
    
    # Get admin details
    email = input("Enter super admin email: ").strip()
    
    if not email:
        print("❌ Email is required!")
        return
    
    password = getpass.getpass("Enter password (min 8 chars): ")
    confirm_password = getpass.getpass("Confirm password: ")
    
    if password != confirm_password:
        print("❌ Passwords don't match!")
        return
    
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        print("\n🔄 Connecting to MongoDB...")
        
        # Check if user already exists
        existing_user = mongodb_user_service.get_user_by_email(email)
        
        if existing_user:
            print(f"\n⚠️  User {email} already exists!")
            print(f"   Current role: {existing_user.get('role', 'user')}")
            
            if existing_user.get('role') != 'super_admin':
                update = input("\n   Update to super_admin? (yes/no): ")
                if update.lower() in ['yes', 'y']:
                    # Update user role
                    mongodb_user_service.update_user_role(email, "super_admin")
                    print(f"\n✅ Updated {email} to super_admin!")
                else:
                    print("\n❌ Cancelled")
            else:
                print(f"\n✅ {email} is already a super_admin!")
            return
        
        # Create new super admin
        print(f"\n🔄 Creating super admin: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="super_admin",
            status="active",
            subscription_status="active",
            metadata={"created_by": "admin_script"}
        )
        
        print(f"\n✅ Super admin created successfully!")
        print(f"📧 Email: {email}")
        print(f"🆔 User ID: {user['id']}")
        print(f"👑 Role: super_admin")
        print(f"🎯 Access: All agents")
        print()
        print("="*60)
        print("You can now login at:")
        print("  Admin Panel: http://localhost:5173/admin")
        print("  Main App: http://localhost:5173/auth")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ Error creating super admin: {e}")
        print("\nMake sure:")
        print("  1. MongoDB is running")
        print("  2. Backend server is not running (to avoid conflicts)")
        print("  3. .env file has correct MONGODB_URL")

if __name__ == "__main__":
    create_super_admin()