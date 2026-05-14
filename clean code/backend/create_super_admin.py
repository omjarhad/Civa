"""
Create Super Admin User
Run this script to create the first super admin account
"""

import os
from dotenv import load_dotenv
from supabase import create_client
import getpass

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
# Try multiple key names
SUPABASE_KEY = (
    os.getenv("SUPABASE_SERVICE_ROLE_KEY") or 
    os.getenv("SUPABASE_SERVICE_KEY") or 
    os.getenv("SUPABASE_KEY")
)

def create_super_admin():
    print("="*60)
    print("🔐 Create Super Admin Account")
    print("="*60)
    print()
    
    # Check configuration
    if not SUPABASE_URL:
        print("❌ SUPABASE_URL not found in .env file!")
        return
    
    if not SUPABASE_KEY:
        print("❌ Supabase key not found in .env file!")
        print("\nPlease add one of these to backend/.env:")
        print("  SUPABASE_SERVICE_ROLE_KEY=your_service_role_key")
        print("  SUPABASE_SERVICE_KEY=your_service_role_key")
        print("\nGet it from:")
        print("  1. Go to https://supabase.com/dashboard")
        print("  2. Select your project")
        print("  3. Settings → API")
        print("  4. Copy 'service_role' key (NOT 'anon' key!)")
        return
    
    print(f"✅ Supabase URL: {SUPABASE_URL}")
    print(f"✅ Using key: {SUPABASE_KEY[:20]}...")
    print()
    
    # Get admin details
    email = input("Enter super admin email: ").strip()
    password = getpass.getpass("Enter password (min 8 chars): ")
    confirm_password = getpass.getpass("Confirm password: ")
    
    if password != confirm_password:
        print("❌ Passwords don't match!")
        return
    
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        # Initialize Supabase client
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        
        print("\n🔄 Creating super admin account...")
        
        # Create user with super_admin role
        response = supabase.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirm": True,
            "user_metadata": {
                "role": "super_admin",
                "status": "active"
            }
        })
        
        print(f"\n✅ Super admin created successfully!")
        print(f"📧 Email: {email}")
        print(f"🆔 User ID: {response.user.id}")
        print(f"👑 Role: super_admin")
        print()
        print("="*60)
        print("You can now login with these credentials")
        print("="*60)
        
    except Exception as e:
        error_msg = str(e)
        print(f"\n❌ Error creating super admin: {error_msg}")
        
        if "service_role" in error_msg.lower() or "anon" in error_msg.lower():
            print("\n⚠️  You're using the ANON key, not SERVICE_ROLE key!")
            print("\nThe anon key looks like: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...role\":\"anon\"...")
            print("The service_role key looks like: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...role\":\"service_role\"...")
            print("\nGet the SERVICE_ROLE key from:")
            print("  Supabase Dashboard → Settings → API → service_role")
        else:
            print("\nMake sure you're using the SUPABASE_SERVICE_ROLE_KEY")
            print("You can find it in your Supabase project settings")

if __name__ == "__main__":
    create_super_admin()
