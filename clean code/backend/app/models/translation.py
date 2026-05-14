"""
Pydantic models for translation API
"""

from pydantic import BaseModel, Field
from typing import Optional, List

class TranslationRequest(BaseModel):
    """Request model for single text translation"""
    text: str = Field(..., description="Text to translate")
    source_lang: str = Field(default='en', description="Source language code (e.g., 'en', 'es')")
    target_lang: str = Field(..., description="Target language code (e.g., 'es', 'fr')")
    max_length: Optional[int] = Field(default=512, description="Maximum length of translation")

class BatchTranslationRequest(BaseModel):
    """Request model for batch text translation"""
    texts: List[str] = Field(..., description="List of texts to translate")
    source_lang: str = Field(default='en', description="Source language code")
    target_lang: str = Field(..., description="Target language code")
    max_length: Optional[int] = Field(default=512, description="Maximum length of translations")

class TranslationResponse(BaseModel):
    """Response model for single text translation"""
    original_text: str
    translated_text: str
    source_lang: str
    target_lang: str

class BatchTranslationResponse(BaseModel):
    """Response model for batch text translation"""
    translations: List[TranslationResponse]
    count: int

class SupportedLanguagesResponse(BaseModel):
    """Response model for supported languages"""
    languages: dict[str, str] = Field(..., description="Mapping of language codes to NLLB codes")
    count: int
