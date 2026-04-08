"""
Admin Management Script
Comprehensive tool to manage admin accounts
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

def show_menu():
    print("\n" + "="*60)
    print("🔧 CIVA Admin Management")
    print("="*60)
    print("1. Create Super Admin")
    print("2. Create Regular Admin") 
    print("3. Create VRM User")
    print("4. Create Default Accounts (Quick Setup)")
    print("5. List All Admins & VRM Users")
    print("6. Promote User to Admin")
    print("7. Promote Admin to Super Admin")
    print("8. Reset Admin Password")
    print("9. Exit")
    print("="*60)

def create_super_admin():
    print("\n🔐 Create Super Admin")
    print("-" * 30)
    
    email = input("Enter email: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    password = getpass.getpass("Enter password (min 8 chars): ")
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        existing = mongodb_user_service.get_user_by_email(email)
        if existing:
            if existing.get('role') == 'super_admin':
                print(f"✅ {email} is already a super admin!")
                return
            else:
                mongodb_user_service.update_user_role(email, "super_admin")
                print(f"✅ Promoted {email} to super admin!")
                return
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="super_admin",
            status="active"
        )
        
        print(f"✅ Super admin created: {email}")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def create_regular_admin():
    print("\n👤 Create Regular Admin")
    print("-" * 30)
    
    email = input("Enter email: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    password = getpass.getpass("Enter password (min 8 chars): ")
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        existing = mongodb_user_service.get_user_by_email(email)
        if existing:
            if existing.get('role') in ['admin', 'super_admin']:
                print(f"✅ {email} is already an admin!")
                return
            else:
                mongodb_user_service.update_user_role(email, "admin")
                print(f"✅ Promoted {email} to admin!")
                return
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="admin",
            status="active"
        )
        
        print(f"✅ Admin created: {email}")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def create_vrm_user():
    print("\n🔍 Create VRM User")
    print("-" * 30)
    
    email = input("Enter email: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    password = getpass.getpass("Enter password (min 8 chars): ")
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        return
    
    try:
        existing = mongodb_user_service.get_user_by_email(email)
        if existing:
            if existing.get('role') == 'vrm':
                print(f"✅ {email} is already a VRM user!")
                return
            else:
                mongodb_user_service.update_user_role(email, "vrm")
                print(f"✅ Updated {email} to VRM user!")
                return
        
        user = mongodb_user_service.create_user(
            email=email,
            password=password,
            role="vrm",
            status="active"
        )
        
        print(f"✅ VRM user created: {email}")
        print(f"🔍 VRM Access: Questionnaire review and approval")
        print(f"🌐 VRM Login: http://localhost:5173/vrm")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def create_default_accounts():
    print("\n⚡ Quick Setup - Creating Default Accounts")
    print("-" * 50)
    
    accounts = [
        {"email": "admin@civa.com", "password": "admin123", "role": "super_admin", "name": "Super Admin"},
        {"email": "admin.regular@civa.com", "password": "admin123", "role": "admin", "name": "Regular Admin"},
        {"email": "vrm@civa.com", "password": "vrm123", "role": "vrm", "name": "VRM User"},
    ]
    
    for account in accounts:
        try:
            existing = mongodb_user_service.get_user_by_email(account["email"])
            if existing:
                print(f"✅ {account['name']} already exists: {account['email']}")
                continue
            
            user = mongodb_user_service.create_user(
                email=account["email"],
                password=account["password"],
                role=account["role"],
                status="active"
            )
            
            print(f"✅ Created {account['name']}: {account['email']}")
            
        except Exception as e:
            print(f"❌ Failed to create {account['name']}: {e}")
    
    print(f"\n🔑 Default Login Credentials:")
    print(f"   Super Admin: admin@civa.com / admin123")
    print(f"   Regular Admin: admin.regular@civa.com / admin123")
    print(f"   VRM User: vrm@civa.com / vrm123")
    print(f"\n🌐 Login URLs:")
    print(f"   Admin Panel: http://localhost:5173/admin")
    print(f"   VRM Panel: http://localhost:5173/vrm")

def list_admins():
    print("\n📋 Current Admins & VRM Users")
    print("-" * 40)
    
    try:
        # Get all users with admin/vrm roles
        users = mongodb_user_service.users.find({
            "role": {"$in": ["admin", "super_admin", "vrm"]}
        })
        
        admins = list(users)
        
        if not admins:
            print("No admin or VRM users found.")
            return
        
        print(f"Found {len(admins)} admin/VRM user(s):\n")
        
        for i, admin in enumerate(admins, 1):
            if admin.get('role') == 'super_admin':
                role_icon = "👑"
            elif admin.get('role') == 'admin':
                role_icon = "👤"
            elif admin.get('role') == 'vrm':
                role_icon = "🔍"
            else:
                role_icon = "❓"
                
            status_icon = "✅" if admin.get('status') == 'active' else "❌"
            
            print(f"{i}. {role_icon} {admin['email']}")
            print(f"   Role: {admin.get('role', 'unknown')}")
            print(f"   Status: {admin.get('status', 'unknown')} {status_icon}")
            print(f"   Created: {admin.get('created_at', 'unknown')}")
            print()
            
    except Exception as e:
        print(f"❌ Error listing admins: {e}")

def promote_user():
    print("\n⬆️ Promote User to Admin")
    print("-" * 30)
    
    email = input("Enter user email to promote: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    try:
        user = mongodb_user_service.get_user_by_email(email)
        if not user:
            print(f"❌ User {email} not found!")
            return
        
        current_role = user.get('role', 'user')
        print(f"Current role: {current_role}")
        
        if current_role in ['admin', 'super_admin']:
            print(f"✅ {email} is already an admin!")
            return
        
        mongodb_user_service.update_user_role(email, "admin")
        print(f"✅ Promoted {email} to admin!")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def promote_to_super():
    print("\n👑 Promote Admin to Super Admin")
    print("-" * 30)
    
    email = input("Enter admin email to promote: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    try:
        user = mongodb_user_service.get_user_by_email(email)
        if not user:
            print(f"❌ User {email} not found!")
            return
        
        current_role = user.get('role', 'user')
        print(f"Current role: {current_role}")
        
        if current_role == 'super_admin':
            print(f"✅ {email} is already a super admin!")
            return
        
        mongodb_user_service.update_user_role(email, "super_admin")
        print(f"✅ Promoted {email} to super admin!")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def reset_password():
    print("\n🔑 Reset Admin Password")
    print("-" * 30)
    
    email = input("Enter admin email: ").strip()
    if not email:
        print("❌ Email required!")
        return
    
    try:
        user = mongodb_user_service.get_user_by_email(email)
        if not user:
            print(f"❌ User {email} not found!")
            return
        
        if user.get('role') not in ['admin', 'super_admin']:
            print(f"❌ {email} is not an admin!")
            return
        
        new_password = getpass.getpass("Enter new password (min 8 chars): ")
        if len(new_password) < 8:
            print("❌ Password must be at least 8 characters!")
            return
        
        # Update password (this would need to be implemented in the service)
        hashed_password = mongodb_user_service.hash_password(new_password)
        mongodb_user_service.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hashed_password}}
        )
        
        print(f"✅ Password reset for {email}")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def main():
    print("🚀 CIVA Admin Management Tool")
    print("Make sure MongoDB is running!")
    
    while True:
        try:
            show_menu()
            choice = input("\nEnter your choice (1-9): ").strip()
            
            if choice == '1':
                create_super_admin()
            elif choice == '2':
                create_regular_admin()
            elif choice == '3':
                create_vrm_user()
            elif choice == '4':
                create_default_accounts()
            elif choice == '5':
                list_admins()
            elif choice == '6':
                promote_user()
            elif choice == '7':
                promote_to_super()
            elif choice == '8':
                reset_password()
            elif choice == '9':
                print("\n👋 Goodbye!")
                break
            else:
                print("❌ Invalid choice! Please enter 1-9.")
                
        except KeyboardInterrupt:
            print("\n\n👋 Goodbye!")
            break
        except Exception as e:
            print(f"\n❌ Unexpected error: {e}")

if __name__ == "__main__":
    main()