"""
Setup MongoDB indexes for password reset tokens collection
Run this once to create the necessary indexes
"""

from app.database.mongodb import get_database
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

RESET_TOKENS_COLLECTION = "password_reset_tokens"

def setup_indexes():
    """Create indexes for password reset tokens collection"""
    try:
        db = get_database()
        reset_tokens = db[RESET_TOKENS_COLLECTION]
        
        # Index on token_hash for fast lookups
        reset_tokens.create_index("token_hash", unique=True)
        logger.info("✅ Created index on token_hash")
        
        # Index on email for cleanup and user lookup
        reset_tokens.create_index("email")
        logger.info("✅ Created index on email")
        
        # Index on expires_at for cleanup queries
        reset_tokens.create_index("expires_at")
        logger.info("✅ Created index on expires_at")
        
        # TTL index to automatically delete expired tokens after 24 hours
        reset_tokens.create_index("expires_at", expireAfterSeconds=86400)
        logger.info("✅ Created TTL index on expires_at (auto-delete after 24 hours)")
        
        # Index on used and used_at for cleanup
        reset_tokens.create_index([("used", 1), ("used_at", 1)])
        logger.info("✅ Created compound index on used and used_at")
        
        logger.info("✅ All indexes created successfully!")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Error creating indexes: {str(e)}")
        return False

if __name__ == "__main__":
    setup_indexes()
