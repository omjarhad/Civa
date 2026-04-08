from fastapi import APIRouter, HTTPException
from app.models.chat import ChatRequest, ChatResponse
from app.services.langchain_service import langchain_service
from app.services.translation_service import translation_service
import uuid
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/message", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    try:
        # Convert conversation history to proper format
        history = [
            {"role": msg.role, "content": msg.content}
            for msg in request.conversationHistory
        ] if request.conversationHistory else []
        
        # Check if translation is needed
        user_language = request.language
        original_message = request.message
        
        # Translate user message to English if needed
        if user_language and user_language != 'en':
            try:
                logger.info(f"Translating user message from {user_language} to English")
                request.message = translation_service.translate(
                    text=request.message,
                    source_lang=user_language,
                    target_lang='en'
                )
            except Exception as e:
                logger.warning(f"Translation failed, using original message: {e}")
        
        # Generate response using LangChain
        response_text = await langchain_service.generate_chat_response(
            message=request.message,
            history=history,
            context=request.context
        )
        
        # Translate response back to user's language if needed
        if user_language and user_language != 'en':
            try:
                logger.info(f"Translating response from English to {user_language}")
                response_text = translation_service.translate(
                    text=response_text,
                    source_lang='en',
                    target_lang=user_language
                )
            except Exception as e:
                logger.warning(f"Response translation failed, using English: {e}")
        
        # Generate conversation ID if new conversation
        conversation_id = str(uuid.uuid4())
        
        return ChatResponse(
            response=response_text,
            conversationId=conversation_id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating chat response: {str(e)}")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "chat"}
