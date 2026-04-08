"""
Test MongoDB Atlas Connection
Run this to verify your MongoDB Atlas connection is working
"""

import os
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

# Load environment variables
load_dotenv()

def test_connection():
    """Test MongoDB Atlas connection"""
    
    mongodb_url = os.getenv("MONGODB_URL")
    mongodb_db_name = os.getenv("MONGODB_DB_NAME", "civa_db")
    
    print("=" * 60)
    print("Testing MongoDB Atlas Connection")
    print("=" * 60)
    print(f"\nDatabase Name: {mongodb_db_name}")
    print(f"Connection URL: {mongodb_url[:50]}..." if mongodb_url else "No URL found")
    print()
    
    if not mongodb_url:
        print("❌ ERROR: MONGODB_URL not found in .env file")
        return False
    
    try:
        print("🔄 Connecting to MongoDB Atlas...")
        
        # Create client with timeout
        client = MongoClient(mongodb_url, serverSelectionTimeoutMS=5000)
        
        # Test connection
        client.admin.command('ping')
        
        print("✅ Successfully connected to MongoDB Atlas!")
        
        # Get database
        db = client[mongodb_db_name]
        
        # List collections
        collections = db.list_collection_names()
        print(f"\n📊 Database: {mongodb_db_name}")
        print(f"📁 Collections found: {len(collections)}")
        
        if collections:
            print("\nExisting collections:")
            for col in collections:
                count = db[col].count_documents({})
                print(f"  - {col}: {count} documents")
        else:
            print("\n⚠️  No collections found yet (this is normal for new database)")
            print("   Collections will be created automatically when you add data")
        
        # Test write permission
        print("\n🔄 Testing write permission...")
        test_collection = db['_connection_test']
        test_doc = {"test": "connection", "timestamp": "2024-01-01"}
        result = test_collection.insert_one(test_doc)
        
        if result.inserted_id:
            print("✅ Write permission: OK")
            # Clean up test document
            test_collection.delete_one({"_id": result.inserted_id})
            print("✅ Delete permission: OK")
        
        print("\n" + "=" * 60)
        print("✅ MongoDB Atlas is ready to use!")
        print("=" * 60)
        
        client.close()
        return True
        
    except ServerSelectionTimeoutError:
        print("\n❌ ERROR: Could not connect to MongoDB Atlas")
        print("\nPossible issues:")
        print("1. Check your internet connection")
        print("2. Verify MongoDB Atlas IP whitelist includes your IP")
        print("   - Go to MongoDB Atlas > Network Access")
        print("   - Add 0.0.0.0/0 to allow all IPs")
        print("3. Verify connection string is correct")
        print("4. Check if MongoDB Atlas cluster is running")
        return False
        
    except ConnectionFailure as e:
        print(f"\n❌ ERROR: Connection failed: {e}")
        print("\nCheck:")
        print("1. Username and password in connection string")
        print("2. Database user has correct permissions")
        print("3. Connection string format is correct")
        return False
        
    except Exception as e:
        print(f"\n❌ ERROR: {type(e).__name__}: {e}")
        return False

if __name__ == "__main__":
    success = test_connection()
    
    if success:
        print("\n✅ You can now run your application!")
        print("\nNext steps:")
        print("1. Create admin user: python create_mongodb_admin.py")
        print("2. Start backend: uvicorn app.main:app --reload")
    else:
        print("\n❌ Please fix the connection issues before proceeding")
        print("\nNeed help? Check:")
        print("- backend/.env file has correct MONGODB_URL")
        print("- MongoDB Atlas Network Access settings")
        print("- MongoDB Atlas Database Access (user permissions)")
