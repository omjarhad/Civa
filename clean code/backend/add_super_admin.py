"""
Add Super Admin to JSON Database
Simple script to create a super admin user
"""

import json
import uuid
from datetime import datetime
import os

USERS_FILE = "users_db.json"

def add_super_admin():
    print("="*60)
    print("🔐 Add Super Admin to Database")
    print("="*60)
    print()
    
    # Get admin email
    email = input("Enter super admin email: ").strip()
    
    if not email:
        print("❌ Email is required!")
        return
    
    # Load existing users
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            data = json.load(f)
    else:
        data = {"users": []}
    
    # Check if user already exists
    for user in data['users']:
        if user['email'].lower() == email.lower():
            print(f"\n⚠️  User {email} already exists!")
            print(f"   Current role: {user['role']}")
            
            if user['role'] != 'super_admin':
                update = input("\n   Update to super_admin? (yes/no): ")
                if update.lower() in ['yes', 'y']:
                    user['role'] = 'super_admin'
                    user['status'] = 'active'
                    
                    with open(USERS_FILE, 'w') as f:
                        json.dump(data, f, indent=2)
                    
                    print(f"\n✅ Updated {email} to super_admin!")
                else:
                    print("\n❌ Cancelled")
            else:
                print(f"\n✅ {email} is already a super_admin!")
            return
    
    # Create new super admin
    new_user = {
        "id": str(uuid.uuid4()),
        "email": email,
        "role": "super_admin",
        "status": "active",
        "created_at": datetime.utcnow().isoformat(),
        "last_login": None,
        "document_count": 0,
        "storage_used": 0
    }
    
    data['users'].append(new_user)
    
    # Save to file
    with open(USERS_FILE, 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"\n✅ Super admin created successfully!")
    print(f"📧 Email: {email}")
    print(f"🆔 User ID: {new_user['id']}")
    print(f"👑 Role: super_admin")
    print()
    print("="*60)
    print("You can now login at /admin with this email")
    print("Password: Any password (for now - add hashing in production!)")
    print("="*60)

if __name__ == "__main__":
    add_super_admin()
