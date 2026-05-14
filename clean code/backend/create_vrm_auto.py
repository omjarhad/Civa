"""
Auto-create VRM (Verification Review Manager) User
Creates vrm@civa.com with a default password
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service

load_dotenv()

def create_default_vrm():
    print("="*60)
    print("🔐 Creating Default VRM Account")
    print("="*60)
    
    # Default credentials
    email = "vrm@civa.com"
    password = "VRM@123"
    
    try:
        print("\n🔄 Connecting to MongoDB Atlas...")
        
        # Check if user already exists
        existing_user = mongodb_user_service.get_user_by_email(email)
        
        if existing_user:
            print(f"\n✅ VRM user already exists!")
            print(f"📧 Email: {email}")
            print(f"👑 Role: {existing_user.get('role', 'user')}")
            
            if existing_user.get('role') != 'vrm':
                print(f"\n🔄 Updating to vrm role...")
                mongodb_user_service.update_user_role(email, "vrm")
                print(f"✅ Updated to vrm role!")
            
            print(f"\n" + "="*60)
            print(f"VRM Login Credentials:")
            print(f"  Email: {email}")
            print(f"  Password: {password}")
            print(f"="*60)
            return
        
        # Create new VRM user
        print(f"\n🔄 Creating VRM user: {email}")
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="vrm",
            status="active",
            subscription_status="active",
            metadata={
                "created_by": "auto_setup",
                "first_name": "VRM",
                "last_name": "Manager"
            }
        )
        
        print(f"\n✅ VRM user created successfully!")
        print(f"\n" + "="*60)
        print(f"VRM Login Credentials:")
        print(f"  Email: {email}")
        print(f"  Password: {password}")
        print(f"="*60)
        print(f"\n🆔 User ID: {user['id']}")
        print(f"👑 Role: vrm")
        print(f"🎯 Access: Questionnaire Review & Approval")
        print()
        print("="*60)
        print("VRM can now login at:")
        print("  VRM Panel: http://localhost:5173/vrm")
        print("  API Docs: http://localhost:8000/docs")
        print("="*60)
        print("\n⚠️  IMPORTANT: Change the password after first login!")
        
    except Exception as e:
        print(f"\n❌ Error creating VRM user: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    create_default_vrm()
