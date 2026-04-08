"""
Script to expire a user's trial for testing purposes
Usage: python expire_trial.py <email>
"""

import sys
from datetime import datetime, timedelta
from app.database.mongodb import get_database, USERS_COLLECTION

def expire_trial(email: str):
    """Set user's trial to expired"""
    db = get_database()
    users = db[USERS_COLLECTION]
    
    # Find user
    user = users.find_one({"email": email})
    
    if not user:
        print(f"❌ User not found: {email}")
        return
    
    # Set trial_ends_at to yesterday (expired)
    yesterday = datetime.utcnow() - timedelta(days=1)
    
    result = users.update_one(
        {"email": email},
        {
            "$set": {
                "trial_ends_at": yesterday,
                "subscription_status": "expired"
            }
        }
    )
    
    if result.modified_count > 0:
        print(f"✅ Trial expired for: {email}")
        print(f"   Trial ended: {yesterday}")
        print(f"   Status: expired")
    else:
        print(f"❌ Failed to update user")

def set_trial_days(email: str, days: int):
    """Set user's trial to expire in X days"""
    db = get_database()
    users = db[USERS_COLLECTION]
    
    # Find user
    user = users.find_one({"email": email})
    
    if not user:
        print(f"❌ User not found: {email}")
        return
    
    # Set trial_ends_at to X days from now
    trial_end = datetime.utcnow() + timedelta(days=days)
    
    result = users.update_one(
        {"email": email},
        {
            "$set": {
                "trial_ends_at": trial_end,
                "subscription_status": "trial" if days > 0 else "expired"
            }
        }
    )
    
    if result.modified_count > 0:
        print(f"✅ Trial updated for: {email}")
        print(f"   Trial ends: {trial_end}")
        print(f"   Days left: {days}")
        print(f"   Status: {'trial' if days > 0 else 'expired'}")
    else:
        print(f"❌ Failed to update user")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage:")
        print("  Expire trial:        python expire_trial.py <email>")
        print("  Set trial days:      python expire_trial.py <email> <days>")
        print("\nExamples:")
        print("  python expire_trial.py user@example.com")
        print("  python expire_trial.py user@example.com 0")
        print("  python expire_trial.py user@example.com 3")
        sys.exit(1)
    
    email = sys.argv[1]
    
    if len(sys.argv) >= 3:
        days = int(sys.argv[2])
        set_trial_days(email, days)
    else:
        expire_trial(email)
