"""
Fix User Role Script
Change a user's role from super_admin to regular user
"""

import os
import sys
from dotenv import load_dotenv

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def fix_user_role():
    print("="*60)
    print("🔧 Fix User Role")
    print("="*60)
    
    email = "amitarote5757@gmail.com"
    new_role = "user"  # Change to regular user
    
    try:
        print(f"\n🔄 Checking user: {email}")
        
        # Get current user info
        user = mongodb_user_service.get_user_by_email(email)
        if not user:
            print(f"❌ User {email} not found!")
            return
        
        print(f"📋 Current role: {user.get('role')}")
        print(f"📋 Current status: {user.get('status')}")
        
        # Update role
        print(f"\n🔄 Updating role to: {new_role}")
        success = mongodb_user_service.update_user_role(email, new_role)
        
        if success:
            print(f"✅ Successfully updated {email} to {new_role}!")
            
            # Verify the change
            updated_user = mongodb_user_service.get_user_by_email(email)
            print(f"✅ Verified new role: {updated_user.get('role')}")
        else:
            print(f"❌ Failed to update user role")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    fix_user_role()