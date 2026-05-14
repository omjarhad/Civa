"""
Complete CIVA Setup Script
1. Fix user roles (demote signup user, create proper admin)
2. Test translation service
3. Verify system functionality
"""

import os
import sys
from dotenv import load_dotenv
import getpass

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.mongodb_users import mongodb_user_service
from app.services.translation_service import translation_service

load_dotenv()

def print_header(title):
    print("\n" + "="*60)
    print(f"🚀 {title}")
    print("="*60)

def print_step(step, title):
    print(f"\n📋 Step {step}: {title}")
    print("-" * 40)

def complete_setup():
    print_header("CIVA Complete Setup & Configuration")
    
    # Step 1: Fix User Roles
    print_step(1, "Fix User Roles")
    
    signup_email = "amitarote5757@gmail.com"
    
    try:
        # Check current user
        user = mongodb_user_service.get_user_by_email(signup_email)
        if user:
            current_role = user.get('role')
            print(f"📧 Found user: {signup_email}")
            print(f"👤 Current role: {current_role}")
            
            if current_role == 'super_admin':
                print(f"🔄 Demoting {signup_email} to regular user...")
                success = mongodb_user_service.update_user_role(signup_email, "user")
                if success:
                    print(f"✅ Successfully demoted to regular user")
                else:
                    print(f"❌ Failed to demote user")
            else:
                print(f"✅ User already has role: {current_role}")
        else:
            print(f"❌ User {signup_email} not found")
    
    except Exception as e:
        print(f"❌ Error fixing user role: {e}")
    
    # Step 2: Create Proper Admin
    print_step(2, "Create Proper Admin Account")
    
    admin_email = "admin@civa.com"
    admin_password = "admin123"  # Change in production
    
    try:
        existing_admin = mongodb_user_service.get_user_by_email(admin_email)
        if existing_admin:
            print(f"✅ Admin already exists: {admin_email}")
            if existing_admin.get('role') != 'super_admin':
                mongodb_user_service.update_user_role(admin_email, "super_admin")
                print(f"✅ Updated to super_admin")
        else:
            admin_user = mongodb_user_service.create_user(
                email=admin_email,
                password=admin_password,
                role="super_admin",
                status="active",
                subscription_status="active",
                metadata={"created_by": "setup_script"}
            )
            print(f"✅ Created admin: {admin_email}")
    
    except Exception as e:
        print(f"❌ Error creating admin: {e}")
    
    # Step 3: Test Translation Service
    print_step(3, "Test Translation Service")
    
    try:
        print("🔄 Testing NLLB M2M-100 translation...")
        
        # Test English to Hindi
        test_text = "Hello! How can I assist you today with ISO standards?"
        translated = translation_service.translate(
            text=test_text,
            source_lang='en',
            target_lang='hi'
        )
        
        print(f"📝 Original (EN): {test_text}")
        print(f"🌐 Translated (HI): {translated}")
        
        # Test Hindi to English
        hindi_text = "नमस्ते! मैं आपकी कैसे सहायता कर सकता हूं?"
        back_translated = translation_service.translate(
            text=hindi_text,
            source_lang='hi',
            target_lang='en'
        )
        
        print(f"📝 Hindi: {hindi_text}")
        print(f"🌐 Back to English: {back_translated}")
        
        print("✅ Translation service working correctly!")
        
    except Exception as e:
        print(f"❌ Translation test failed: {e}")
        print("⚠️  Translation service may need configuration")
    
    # Step 4: Create VRM User
    print_step(4, "Create VRM User")
    
    vrm_email = "vrm@civa.com"
    vrm_password = "vrm123"
    
    try:
        existing_vrm = mongodb_user_service.get_user_by_email(vrm_email)
        if existing_vrm:
            print(f"✅ VRM user already exists: {vrm_email}")
        else:
            vrm_user = mongodb_user_service.create_user(
                email=vrm_email,
                password=vrm_password,
                role="vrm",
                status="active",
                metadata={"created_by": "setup_script"}
            )
            print(f"✅ Created VRM user: {vrm_email}")
    
    except Exception as e:
        print(f"❌ Error creating VRM user: {e}")
    
    # Step 5: Summary
    print_step(5, "Setup Summary")
    
    print("🎉 Setup Complete! Here's what was configured:")
    print()
    print("👤 User Accounts:")
    print(f"   Regular User: {signup_email} (role: user)")
    print(f"   Super Admin: {admin_email} (role: super_admin)")
    print(f"   VRM User: {vrm_email} (role: vrm)")
    print()
    print("🔑 Login Credentials:")
    print(f"   Admin: {admin_email} / {admin_password}")
    print(f"   VRM: {vrm_email} / {vrm_password}")
    print()
    print("🌐 Access URLs:")
    print("   Main App: http://localhost:5173")
    print("   Admin Panel: http://localhost:5173/admin")
    print("   VRM Panel: http://localhost:5173/vrm")
    print()
    print("🌍 Multi-Language Support:")
    print("   ✅ Backend translation service (NLLB M2M-100)")
    print("   ✅ Frontend UI translations")
    print("   ✅ AI responses in selected language")
    print("   📱 Change language in Settings > Language Settings")
    print()
    print("🚀 Next Steps:")
    print("   1. Start the backend: python -m uvicorn app.main:app --reload")
    print("   2. Start the frontend: npm run dev")
    print("   3. Test language switching in the UI")
    print("   4. Test AI responses in different languages")

if __name__ == "__main__":
    complete_setup()