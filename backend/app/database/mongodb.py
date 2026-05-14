"""
MongoDB connection and database setup
"""

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection string
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("MONGODB_DATABASE", "civa_platform")

# Async client for FastAPI
async_client = None
async_db = None

# Sync client for scripts
sync_client = None
sync_db = None

def get_database():
    """Get sync database connection (for scripts)"""
    global sync_client, sync_db
    if sync_client is None:
        sync_client = MongoClient(MONGODB_URL)
        sync_db = sync_client[DATABASE_NAME]
    return sync_db

async def get_async_database():
    """Get async database connection (for FastAPI)"""
    global async_client, async_db
    if async_client is None:
        async_client = AsyncIOMotorClient(MONGODB_URL)
        async_db = async_client[DATABASE_NAME]
    return async_db

async def close_database():
    """Close database connections"""
    global async_client, sync_client
    if async_client:
        async_client.close()
    if sync_client:
        sync_client.close()

# Collections
USERS_COLLECTION = "users"
DOCUMENTS_COLLECTION = "documents"
ACTIVITY_LOGS_COLLECTION = "activity_logs"
CHATS_COLLECTION = "chats"
QUIZZES_COLLECTION = "quizzes"
AUDITS_COLLECTION = "audits"
RESET_TOKENS_COLLECTION = "password_reset_tokens"
