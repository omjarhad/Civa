"""
Test script for password reset functionality
Tests the complete password reset flow
"""

import requests
import time
import json

API_URL = "http://localhost:8000"
TEST_EMAIL = "test@example.com"
TEST_PASSWORD = "OldPassword123!"
NEW_PASSWORD = "NewPassword123!"

def test_password_reset_flow():
    """Test the complete password reset flow"""
    
    print("🧪 Testing Password Reset Flow\n")
    print("=" * 60)
    
    # Step 1: Request password reset
    print("\n1️⃣  Requesting password reset...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/request",
        json={"email": TEST_EMAIL}
    )
    
    if response.status_code == 200:
        print("✅ Password reset requested successfully")
        print(f"   Response: {response.json()}")
    else:
        print(f"❌ Failed: {response.status_code} - {response.text}")
        return False
    
    # Step 2: Get token from logs (in production, this would be from email)
    print("\n2️⃣  Check backend logs for reset token")
    print("   In production, user would receive this via email")
    token = input("   Enter the reset token from logs: ").strip()
    
    if not token:
        print("❌ No token provided")
        return False
    
    # Step 3: Validate token
    print("\n3️⃣  Validating reset token...")
    response = requests.get(
        f"{API_URL}/api/auth/reset-password/validate/{token}"
    )
    
    if response.status_code == 200:
        data = response.json()
        if data.get("valid"):
            print("✅ Token is valid")
            print(f"   Email: {data.get('email')}")
        else:
            print(f"❌ Token invalid: {data.get('message')}")
            return False
    else:
        print(f"❌ Failed: {response.status_code} - {response.text}")
        return False
    
    # Step 4: Confirm password reset
    print("\n4️⃣  Resetting password...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/confirm",
        json={
            "token": token,
            "new_password": NEW_PASSWORD,
            "confirm_password": NEW_PASSWORD
        }
    )
    
    if response.status_code == 200:
        print("✅ Password reset successfully")
        print(f"   Response: {response.json()}")
    else:
        print(f"❌ Failed: {response.status_code} - {response.text}")
        return False
    
    # Step 5: Try to use token again (should fail)
    print("\n5️⃣  Testing token reuse (should fail)...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/confirm",
        json={
            "token": token,
            "new_password": NEW_PASSWORD,
            "confirm_password": NEW_PASSWORD
        }
    )
    
    if response.status_code == 400:
        print("✅ Token reuse blocked (as expected)")
    else:
        print(f"⚠️  Unexpected response: {response.status_code}")
    
    # Step 6: Test login with new password
    print("\n6️⃣  Testing login with new password...")
    response = requests.post(
        f"{API_URL}/api/auth/signin",
        json={
            "email": TEST_EMAIL,
            "password": NEW_PASSWORD
        }
    )
    
    if response.status_code == 200:
        print("✅ Login successful with new password")
        data = response.json()
        print(f"   User: {data.get('user', {}).get('email')}")
    else:
        print(f"❌ Login failed: {response.status_code} - {response.text}")
        return False
    
    print("\n" + "=" * 60)
    print("✅ All tests passed!")
    return True

def test_rate_limiting():
    """Test rate limiting on password reset"""
    
    print("\n🧪 Testing Rate Limiting\n")
    print("=" * 60)
    
    print("\nSending 4 password reset requests (limit is 3/hour)...")
    
    for i in range(4):
        print(f"\n{i+1}. Sending request...")
        response = requests.post(
            f"{API_URL}/api/auth/reset-password/request",
            json={"email": TEST_EMAIL}
        )
        
        if response.status_code == 200:
            print(f"   ✅ Request {i+1} succeeded")
        elif response.status_code == 429:
            print(f"   ✅ Request {i+1} rate limited (as expected)")
        else:
            print(f"   ⚠️  Unexpected response: {response.status_code}")
        
        time.sleep(1)
    
    print("\n" + "=" * 60)

def test_token_validation():
    """Test various token validation scenarios"""
    
    print("\n🧪 Testing Token Validation\n")
    print("=" * 60)
    
    # Test invalid token
    print("\n1️⃣  Testing invalid token...")
    response = requests.get(
        f"{API_URL}/api/auth/reset-password/validate/invalid_token_123"
    )
    data = response.json()
    
    if not data.get("valid"):
        print("✅ Invalid token rejected")
    else:
        print("❌ Invalid token accepted (should be rejected)")
    
    # Test empty token
    print("\n2️⃣  Testing empty token...")
    response = requests.get(
        f"{API_URL}/api/auth/reset-password/validate/"
    )
    
    if response.status_code == 404:
        print("✅ Empty token rejected")
    else:
        print(f"⚠️  Unexpected response: {response.status_code}")
    
    print("\n" + "=" * 60)

def test_password_validation():
    """Test password validation rules"""
    
    print("\n🧪 Testing Password Validation\n")
    print("=" * 60)
    
    # First, request a reset
    print("\n1️⃣  Requesting password reset...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/request",
        json={"email": TEST_EMAIL}
    )
    
    if response.status_code != 200:
        print("❌ Failed to request reset")
        return
    
    token = input("\n   Enter the reset token from logs: ").strip()
    
    # Test short password
    print("\n2️⃣  Testing short password (should fail)...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/confirm",
        json={
            "token": token,
            "new_password": "short",
            "confirm_password": "short"
        }
    )
    
    if response.status_code == 400:
        print("✅ Short password rejected")
    else:
        print(f"⚠️  Unexpected response: {response.status_code}")
    
    # Test mismatched passwords
    print("\n3️⃣  Testing mismatched passwords (should fail)...")
    response = requests.post(
        f"{API_URL}/api/auth/reset-password/confirm",
        json={
            "token": token,
            "new_password": "Password123!",
            "confirm_password": "DifferentPassword123!"
        }
    )
    
    if response.status_code == 400:
        print("✅ Mismatched passwords rejected")
    else:
        print(f"⚠️  Unexpected response: {response.status_code}")
    
    print("\n" + "=" * 60)

def main():
    """Run all tests"""
    
    print("\n" + "=" * 60)
    print("🧪 PASSWORD RESET SYSTEM TEST SUITE")
    print("=" * 60)
    
    print("\n⚠️  Prerequisites:")
    print("   1. Backend server running on http://localhost:8000")
    print("   2. MongoDB connected")
    print("   3. Test user exists with email:", TEST_EMAIL)
    print("   4. Indexes created (run setup_reset_tokens_indexes.py)")
    
    proceed = input("\n✅ Ready to proceed? (y/n): ").strip().lower()
    
    if proceed != 'y':
        print("❌ Test cancelled")
        return
    
    # Run tests
    try:
        # Test 1: Complete flow
        test_password_reset_flow()
        
        # Test 2: Rate limiting
        test_rate_limiting()
        
        # Test 3: Token validation
        test_token_validation()
        
        # Test 4: Password validation
        test_password_validation()
        
        print("\n" + "=" * 60)
        print("✅ ALL TESTS COMPLETED")
        print("=" * 60)
        
    except KeyboardInterrupt:
        print("\n\n❌ Tests interrupted by user")
    except Exception as e:
        print(f"\n\n❌ Test error: {str(e)}")

if __name__ == "__main__":
    main()
