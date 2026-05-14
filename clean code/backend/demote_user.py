"""
Quick Fix: Demote User from Super Admin to Regular User
"""

import os
import sys
from dotenv import load_dotenv

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def demote_user():
    print("="*60)
    print("🔧 Demote User from Super Admin")
    print("="*60)
    
    email = "amitarote5757@gmail.com"
    
    try:
        print(f"\n🔄 Processing user: {email}")
        
        # Get current user
        user = mongodb_user_service.get_user_by_email(email)
        if not user:
            print(f"❌ User not found: {email}")
            return
        
        current_role = user.get('role')
        print(f"📋 Current role: {current_role}")
        
        if current_role != 'super_admin':
            print(f"✅ User is already {current_role}, no change needed")
            return
        
        # Update to regular user
        print(f"🔄 Changing role from {current_role} to user...")
        success = mongodb_user_service.update_user_role(email, "user")
        
        if success:
            print(f"✅ Successfully changed {email} to regular user!")
            
            # Verify
            updated_user = mongodb_user_service.get_user_by_email(email)
            print(f"✅ Verified new role: {updated_user.get('role')}")
            
            print(f"\n📋 User Details:")
            print(f"   Email: {email}")
            print(f"   Role: {updated_user.get('role')}")
            print(f"   Status: {updated_user.get('status')}")
            print(f"   Subscription: {updated_user.get('subscription_status')}")
        else:
            print(f"❌ Failed to update user role")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    demote_user()