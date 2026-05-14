"""
Translation API endpoints using Meta's NLLB M2M-100 model
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from app.models.translation import (
    TranslationRequest,
    BatchTranslationRequest,
    TranslationResponse,
    BatchTranslationResponse,
    SupportedLanguagesResponse
)
from app.services.translation_service import translation_service
from app.middleware.auth import get_current_user
from app.middleware.rate_limit import limiter
from slowapi import Limiter
from slowapi.util import get_remote_address
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/translate", response_model=TranslationResponse)
# @limiter.limit("30/minute")
async def translate_text(
    http_request: Request,
    translation_request: TranslationRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Translate text from source language to target language using NLLB M2M-100
    
    - **text**: Text to translate
    - **source_lang**: Source language code (default: 'en')
    - **target_lang**: Target language code (required)
    - **max_length**: Maximum length of translation (default: 512)
    
    Supported languages: en, es, fr, de, it, pt, ru, zh, ja, ko, ar, hi
    """
    try:
        logger.info(f"Translation request: {translation_request.source_lang} -> {translation_request.target_lang}")
        
        # Validate language support
        if not translation_service.is_language_supported(translation_request.source_lang):
            raise HTTPException(
                status_code=400,
                detail=f"Source language '{translation_request.source_lang}' is not supported"
            )
        
        if not translation_service.is_language_supported(translation_request.target_lang):
            raise HTTPException(
                status_code=400,
                detail=f"Target language '{translation_request.target_lang}' is not supported"
            )
        
        # Perform translation
        translated_text = translation_service.translate(
            text=translation_request.text,
            source_lang=translation_request.source_lang,
            target_lang=translation_request.target_lang,
            max_length=translation_request.max_length
        )
        
        return TranslationResponse(
            original_text=translation_request.text,
            translated_text=translated_text,
            source_lang=translation_request.source_lang,
            target_lang=translation_request.target_lang
        )
        
    except ValueError as e:
        logger.error(f"Validation error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Translation error: {e}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")


@router.post("/translate/batch", response_model=BatchTranslationResponse)
# @limiter.limit("10/minute")
async def translate_batch(
    http_request: Request,
    batch_request: BatchTranslationRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Translate multiple texts in batch for better performance
    
    - **texts**: List of texts to translate
    - **source_lang**: Source language code (default: 'en')
    - **target_lang**: Target language code (required)
    - **max_length**: Maximum length of translations (default: 512)
    
    Batch translation is more efficient for translating multiple texts at once.
    """
    try:
        logger.info(f"Batch translation request: {len(batch_request.texts)} texts, {batch_request.source_lang} -> {batch_request.target_lang}")
        
        # Validate language support
        if not translation_service.is_language_supported(batch_request.source_lang):
            raise HTTPException(
                status_code=400,
                detail=f"Source language '{batch_request.source_lang}' is not supported"
            )
        
        if not translation_service.is_language_supported(batch_request.target_lang):
            raise HTTPException(
                status_code=400,
                detail=f"Target language '{batch_request.target_lang}' is not supported"
            )
        
        # Perform batch translation
        translated_texts = translation_service.translate_batch(
            texts=batch_request.texts,
            source_lang=batch_request.source_lang,
            target_lang=batch_request.target_lang,
            max_length=batch_request.max_length
        )
        
        # Build response
        translations = [
            TranslationResponse(
                original_text=original,
                translated_text=translated,
                source_lang=batch_request.source_lang,
                target_lang=batch_request.target_lang
            )
            for original, translated in zip(batch_request.texts, translated_texts)
        ]
        
        return BatchTranslationResponse(
            translations=translations,
            count=len(translations)
        )
        
    except ValueError as e:
        logger.error(f"Validation error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Batch translation error: {e}")
        raise HTTPException(status_code=500, detail=f"Batch translation failed: {str(e)}")


@router.get("/languages", response_model=SupportedLanguagesResponse)
async def get_supported_languages():
    """
    Get list of supported languages and their NLLB codes
    
    Returns a mapping of language codes to NLLB language codes.
    No authentication required for this endpoint.
    """
    try:
        languages = translation_service.get_supported_languages()
        return SupportedLanguagesResponse(
            languages=languages,
            count=len(languages)
        )
    except Exception as e:
        logger.error(f"Error getting supported languages: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health")
async def health_check():
    """Health check endpoint for translation service"""
    return {
        "status": "healthy",
        "service": "translation",
        "model": translation_service.model_name,
        "device": translation_service.device,
        "initialized": translation_service._initialized
    }
