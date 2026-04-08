"""
Create Regular Admin User (not super admin)
Creates an admin with limited privileges
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv
import getpass

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def create_regular_admin():
    print("="*60)
    print("👤 Create Regular Admin Account")
    print("="*60)
    print()
    
    # Get admin details
    email = input("Enter admin email: ").strip()
    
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
            
            if existing_user.get('role') not in ['admin', 'super_admin']:
                update = input("\n   Update to admin? (yes/no): ")
                if update.lower() in ['yes', 'y']:
                    # Update user role
                    mongodb_user_service.update_user_role(email, "admin")
                    print(f"\n✅ Updated {email} to admin!")
                else:
                    print("\n❌ Cancelled")
            else:
                print(f"\n✅ {email} is already an admin!")
            return
        
        # Create new admin
        print(f"\n🔄 Creating admin: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="admin",  # Regular admin, not super_admin
            status="active",
            subscription_status="active",
            metadata={"created_by": "admin_script"}
        )
        
        print(f"\n✅ Admin created successfully!")
        print(f"📧 Email: {email}")
        print(f"🆔 User ID: {user['id']}")
        print(f"👤 Role: admin (regular admin)")
        print(f"🎯 Access: Admin panel (limited)")
        print()
        print("="*60)
        print("Admin Permissions:")
        print("  ✅ View users")
        print("  ✅ Manage user status")
        print("  ❌ Delete users (super admin only)")
        print("  ❌ System settings (super admin only)")
        print()
        print("Login URLs:")
        print("  Admin Panel: http://localhost:5173/admin")
        print("  Main App: http://localhost:5173/auth")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ Error creating admin: {e}")
        print("\nMake sure:")
        print("  1. MongoDB is running")
        print("  2. .env file has correct MONGODB_URL")

def create_default_regular_admin():
    """Create a default regular admin without prompts"""
    print("="*60)
    print("👤 Creating Default Regular Admin")
    print("="*60)
    
    # Default admin credentials
    email = "admin.regular@civa.com"
    password = "admin123"
    
    try:
        print(f"\n🔄 Connecting to MongoDB...")
        
        # Check if user already exists
        existing_user = mongodb_user_service.get_user_by_email(email)
        
        if existing_user:
            print(f"\n✅ Regular admin already exists!")
            print(f"📧 Email: {email}")
            print(f"👤 Role: {existing_user.get('role', 'user')}")
            
            if existing_user.get('role') not in ['admin', 'super_admin']:
                print(f"\n🔄 Updating to admin...")
                mongodb_user_service.update_user_role(email, "admin")
                print(f"✅ Updated to admin!")
            
            print(f"\n🔑 Login Credentials:")
            print(f"   Email: {email}")
            print(f"   Password: {password}")
            return
        
        # Create new admin
        print(f"\n🔄 Creating regular admin: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="admin",
            status="active",
            subscription_status="active",
            metadata={"created_by": "default_admin_script"}
        )
        
        print(f"\n✅ Regular admin created successfully!")
        print(f"📧 Email: {email}")
        print(f"🆔 User ID: {user['id']}")
        print(f"👤 Role: admin")
        
        print(f"\n🔑 Login Credentials:")
        print(f"   Email: {email}")
        print(f"   Password: {password}")
        
        print(f"\n🌐 Access URLs:")
        print(f"   Admin Panel: http://localhost:5173/admin")
        print(f"   Main App: http://localhost:5173/auth")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ Error creating regular admin: {e}")
        print("\nMake sure:")
        print("  1. MongoDB is running")
        print("  2. .env file has correct MONGODB_URL")

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--default":
        create_default_regular_admin()
    else:
        create_regular_admin()