"""
Create a test user with expired trial
Usage: python create_expired_user.py
"""

from datetime import datetime, timedelta
from app.services.mongodb_users import mongodb_user_service

def create_expired_trial_user():
    """Create a user with expired trial for testing"""
    
    email = "expired@test.com"
    password = "Test123456"
    
    try:
        # Create user
        user = mongodb_user_service.create_user(
            email=email,
            password=password
        )
        
        print(f"✅ User created: {email}")
        print(f"   Password: {password}")
        
        # Immediately expire the trial
        yesterday = datetime.utcnow() - timedelta(days=1)
        
        mongodb_user_service.update_user(
            user['id'],
            {
                "trial_ends_at": yesterday,
                "subscription_status": "expired"
            }
        )
        
        print(f"✅ Trial expired")
        print(f"\nYou can now login with:")
        print(f"   Email: {email}")
        print(f"   Password: {password}")
        
    except ValueError as e:
        print(f"❌ Error: {e}")
        print(f"\nIf user already exists, use expire_trial.py instead:")
        print(f"   python expire_trial.py {email}")

if __name__ == "__main__":
    create_expired_trial_user()
