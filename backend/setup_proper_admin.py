"""
Setup Proper Admin Structure
1. Create a dedicated super admin account
2. Demote the signup user to regular user
"""

import os
import sys
from dotenv import load_dotenv
import getpass

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def setup_proper_admin():
    print("="*60)
    print("🔧 Setup Proper Admin Structure")
    print("="*60)
    
    # Step 1: Create dedicated super admin
    print("\n📋 Step 1: Create Dedicated Super Admin")
    print("-" * 40)
    
    admin_email = input("Enter super admin email (e.g., admin@civa.com): ").strip()
    if not admin_email:
        print("❌ Email required!")
        return
    
    admin_password = getpass.getpass("Enter super admin password (min 8 chars): ")
    if len(admin_password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        # Check if admin already exists
        existing_admin = mongodb_user_service.get_user_by_email(admin_email)
        if existing_admin:
            print(f"✅ Admin {admin_email} already exists with role: {existing_admin.get('role')}")
            if existing_admin.get('role') != 'super_admin':
                mongodb_user_service.update_user_role(admin_email, "super_admin")
                print(f"✅ Updated {admin_email} to super_admin!")
        else:
            # Create new super admin
            admin_user = mongodb_user_service.create_user(
                email=admin_email,
                password=admin_password,
                role="super_admin",
                status="active",
                subscription_status="active",
                metadata={"created_by": "admin_setup_script"}
            )
            print(f"✅ Created super admin: {admin_email}")
        
        # Step 2: Demote the signup user
        print(f"\n📋 Step 2: Demote Signup User")
        print("-" * 40)
        
        signup_email = "amitarote5757@gmail.com"
        new_role = "user"
        
        print(f"🔄 Changing {signup_email} from super_admin to {new_role}")
        
        success = mongodb_user_service.update_user_role(signup_email, new_role)
        if success:
            print(f"✅ Successfully demoted {signup_email} to {new_role}")
        else:
            print(f"❌ Failed to update {signup_email}")
        
        # Step 3: Summary
        print(f"\n📋 Final Setup Summary")
        print("=" * 40)
        print(f"👑 Super Admin: {admin_email}")
        print(f"👤 Regular User: {signup_email}")
        print(f"\n🌐 Admin Login: http://localhost:5173/admin")
        print(f"🔑 Admin Credentials: {admin_email} / [your password]")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    setup_proper_admin()