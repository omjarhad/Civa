from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import documents, chat, quiz, audit, vault, admin, user_sync, subscription, vrm, profile
from app.routers import mongodb_auth as auth  # Using MongoDB auth
from app.config import settings
from app.middleware.rate_limit import limiter, RateLimitExceeded, _rate_limit_exceeded_handler
import logging

logger = logging.getLogger(__name__)
cors_origins = settings.cors_origins_list

app = FastAPI(
    title="CIVA API",
    version="1.0.0",
    description="AI-Powered ISO Compliance Platform API"
)

# CORS configuration for React frontend - MUST be first middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[] if "*" in cors_origins else cors_origins,
    allow_origin_regex=".*" if "*" in cors_origins else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Add rate limiting after CORS
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Startup event to initialize RAG service
@app.on_event("startup")
async def startup_event():
    logger.info("🚀 Starting CIVA API...")
    try:
        # Import the vault router which will trigger rag_service initialization
        from app.routers import vault
        logger.info("✅ Vault router imported")
        
        # Now check the rag_service from the router
        from app.services.rag_service import rag_service
        logger.info("✅ RAG service imported successfully")
        
        if rag_service.vectorstore is not None:
            try:
                count = rag_service.vectorstore._collection.count()
                logger.info(f"✅ RAG vector store is initialized with {count} chunks")
            except:
                logger.info("✅ RAG vector store is initialized")
        else:
            logger.warning("⚠️  RAG vector store is NOT initialized")
            
        # Setup password reset token indexes
        try:
            from app.database.mongodb import get_database
            db = get_database()
            reset_tokens = db["password_reset_tokens"]
            
            # Create indexes if they don't exist
            reset_tokens.create_index("token_hash", unique=True)
            reset_tokens.create_index("email")
            reset_tokens.create_index("expires_at")
            reset_tokens.create_index("expires_at", expireAfterSeconds=86400)  # TTL index
            reset_tokens.create_index([("used", 1), ("used_at", 1)])
            
            logger.info("✅ Password reset token indexes created/verified")
        except Exception as index_error:
            logger.warning(f"⚠️  Could not create password reset indexes: {index_error}")
            
    except Exception as e:
        logger.error(f"❌ Failed to initialize RAG service: {e}")
        import traceback
        logger.error(traceback.format_exc())

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(profile.router, prefix="/api/profile", tags=["profile"])
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(quiz.router, prefix="/api/quiz", tags=["quiz"])
app.include_router(audit.router, prefix="/api/audit", tags=["audit"])
app.include_router(vault.router, prefix="/api/vault", tags=["vault"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(user_sync.router, prefix="/api/user", tags=["user"])
app.include_router(subscription.router, prefix="/api/subscription", tags=["subscription"])
app.include_router(vrm.router, prefix="/api/vrm", tags=["vrm"])

# Import and include translation router
from app.routers import translation
app.include_router(translation.router, prefix="/api/translation", tags=["translation"])

@app.get("/")
async def root():
    return {
        "message": "CIVA API - AI-Powered ISO Compliance Platform",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
