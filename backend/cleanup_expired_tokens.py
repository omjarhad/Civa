"""
Cleanup script for expired password reset tokens
Run this periodically (e.g., via cron job or scheduled task)
"""

from app.database.mongodb import get_database
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

RESET_TOKENS_COLLECTION = "password_reset_tokens"

def cleanup_expired_tokens():
    """Remove expired password reset tokens from MongoDB"""
    try:
        db = get_database()
        reset_tokens = db[RESET_TOKENS_COLLECTION]
        
        # Delete tokens that have expired
        result = reset_tokens.delete_many({
            "expires_at": {"$lt": datetime.utcnow()}
        })
        
        logger.info(f"Cleaned up {result.deleted_count} expired password reset tokens")
        
        # Also delete used tokens older than 24 hours
        result = reset_tokens.delete_many({
            "used": True,
            "used_at": {"$lt": datetime.utcnow() - timedelta(hours=24)}
        })
        
        logger.info(f"Cleaned up {result.deleted_count} old used tokens")
        
        return True
        
    except Exception as e:
        logger.error(f"Error cleaning up tokens: {str(e)}")
        return False

if __name__ == "__main__":
    from datetime import timedelta
    cleanup_expired_tokens()
