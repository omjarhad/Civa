"""
Rate limiting middleware for API protection
"""
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request
import logging

logger = logging.getLogger(__name__)

def get_remote_address_skip_options(request: Request):
    """Skip rate limiting for OPTIONS requests"""
    logger.info(f"Rate limiter check: {request.method} {request.url}")
    if request.method == "OPTIONS":
        logger.info("Skipping rate limiting for OPTIONS request")
        return None  # Skip rate limiting for OPTIONS
    return get_remote_address(request)

# Create limiter instance
limiter = Limiter(key_func=get_remote_address_skip_options)

# Rate limit configurations
RATE_LIMITS = {
    "auth": "5/minute",  # 5 login attempts per minute
    "api": "100/minute",  # 100 API calls per minute
    "upload": "10/minute",  # 10 file uploads per minute
    "search": "30/minute",  # 30 searches per minute
}
