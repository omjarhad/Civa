"""
Add test users to the database
"""

import json
import uuid
from datetime import datetime
import os

USERS_FILE = "users_db.json"

def add_test_users():
    print("🧪 Adding test users...")
    
    # Load existing users
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            data = json.load(f)
    else:
        data = {"users": []}
    
    test_users = [
        {"email": "john@example.com", "role": "user"},
        {"email": "jane@example.com", "role": "user"},
        {"email": "admin@example.com", "role": "super_admin"},
        {"email": "bob@test.com", "role": "user"},
        {"email": "alice@test.com", "role": "user"},
    ]
    
    added = 0
    for user_data in test_users:
        # Check if exists
        exists = any(u['email'] == user_data['email'] for u in data['users'])
        if exists:
            print(f"⏭️  Skipping {user_data['email']} (already exists)")
            continue
        
        # Create user
        new_user = {
            "id": str(uuid.uuid4()),
            "email": user_data['email'],
            "role": user_data['role'],
            "status": "active",
            "created_at": datetime.utcnow().isoformat(),
            "last_login": None,
            "document_count": 0,
            "storage_used": 0
        }
        
        data['users'].append(new_user)
        print(f"✅ Added {user_data['email']} ({user_data['role']})")
        added += 1
    
    # Save
    with open(USERS_FILE, 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"\n🎉 Added {added} test users!")
    print(f"📊 Total users in database: {len(data['users'])}")

if __name__ == "__main__":
    add_test_users()
