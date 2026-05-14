"""
Setup MongoDB Atlas Database and Collections
This script will create the database and all required collections with indexes
"""

import os
from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import CollectionInvalid, OperationFailure
import sys

# Load environment variables
load_dotenv()

def setup_mongodb_atlas():
    """Setup MongoDB Atlas database and collections"""
    
    mongodb_url = os.getenv("MONGODB_URL")
    mongodb_db_name = os.getenv("MONGODB_DB_NAME", "civa_db")
    
    if not mongodb_url:
        print("❌ ERROR: MONGODB_URL not found in .env file")
        sys.exit(1)
    
    try:
        print("=" * 70)
        print("MongoDB Atlas Database Setup")
        print("=" * 70)
        print(f"\n🔄 Connecting to MongoDB Atlas...")
        
        # Connect to MongoDB
        client = MongoClient(mongodb_url, serverSelectionTimeoutMS=10000)
        
        # Test connection
        client.admin.command('ping')
        print("✅ Connected to MongoDB Atlas successfully!")
        
        # Get or create database
        db = client[mongodb_db_name]
        print(f"\n📊 Database: {mongodb_db_name}")
        
        # Define collections and their indexes
        collections_config = {
            'users': {
                'indexes': [
                    {'keys': [('email', ASCENDING)], 'unique': True},
                    {'keys': [('id', ASCENDING)], 'unique': True},
                    {'keys': [('role', ASCENDING)]},
                    {'keys': [('status', ASCENDING)]},
                    {'keys': [('created_at', DESCENDING)]},
                ]
            },
            'documents': {
                'indexes': [
                    {'keys': [('id', ASCENDING)], 'unique': True},
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('category', ASCENDING)]},
                    {'keys': [('created_at', DESCENDING)]},
                ]
            },
            'chat_messages': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('created_at', DESCENDING)]},
                ]
            },
            'quiz_results': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('created_at', DESCENDING)]},
                ]
            },
            'audit_logs': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('action', ASCENDING)]},
                    {'keys': [('timestamp', DESCENDING)]},
                ]
            },
            'activity_logs': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('action', ASCENDING)]},
                    {'keys': [('timestamp', DESCENDING)]},
                ]
            },
            'subscriptions': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)], 'unique': True},
                    {'keys': [('status', ASCENDING)]},
                    {'keys': [('plan', ASCENDING)]},
                ]
            },
            'translations': {
                'indexes': [
                    {'keys': [('key', ASCENDING), ('language', ASCENDING)], 'unique': True},
                    {'keys': [('language', ASCENDING)]},
                ]
            },
            'vault_documents': {
                'indexes': [
                    {'keys': [('user_id', ASCENDING)]},
                    {'keys': [('created_at', DESCENDING)]},
                ]
            }
        }
        
        print(f"\n🔄 Creating collections and indexes...\n")
        
        created_count = 0
        existing_count = 0
        
        for collection_name, config in collections_config.items():
            try:
                # Create collection if it doesn't exist
                if collection_name not in db.list_collection_names():
                    db.create_collection(collection_name)
                    print(f"✅ Created collection: {collection_name}")
                    created_count += 1
                else:
                    print(f"ℹ️  Collection exists: {collection_name}")
                    existing_count += 1
                
                # Create indexes
                collection = db[collection_name]
                for index_config in config['indexes']:
                    try:
                        collection.create_index(
                            index_config['keys'],
                            unique=index_config.get('unique', False)
                        )
                    except OperationFailure:
                        # Index might already exist
                        pass
                
                # Show document count
                count = collection.count_documents({})
                print(f"   📄 Documents: {count}")
                
            except CollectionInvalid:
                print(f"ℹ️  Collection already exists: {collection_name}")
                existing_count += 1
            except Exception as e:
                print(f"⚠️  Warning for {collection_name}: {e}")
        
        print(f"\n" + "=" * 70)
        print(f"✅ Database setup complete!")
        print(f"=" * 70)
        print(f"\n📊 Summary:")
        print(f"   - Database: {mongodb_db_name}")
        print(f"   - Collections created: {created_count}")
        print(f"   - Collections existing: {existing_count}")
        print(f"   - Total collections: {len(collections_config)}")
        
        # List all collections
        all_collections = db.list_collection_names()
        print(f"\n📁 All collections in database:")
        for col in sorted(all_collections):
            count = db[col].count_documents({})
            print(f"   - {col}: {count} documents")
        
        print(f"\n✅ MongoDB Atlas is ready!")
        print(f"\nNext steps:")
        print(f"1. Test connection: python test_mongodb_connection.py")
        print(f"2. Create admin user: python create_mongodb_admin.py")
        print(f"3. Start backend: uvicorn app.main:app --reload")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"\n❌ ERROR: {type(e).__name__}: {e}")
        print(f"\nTroubleshooting:")
        print(f"1. Check MongoDB Atlas Network Access (IP whitelist)")
        print(f"2. Verify connection string in .env file")
        print(f"3. Ensure database user has correct permissions")
        return False

if __name__ == "__main__":
    success = setup_mongodb_atlas()
    sys.exit(0 if success else 1)
