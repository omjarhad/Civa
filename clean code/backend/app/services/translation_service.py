"""
Translation Service using hosted NLLB (No Language Left Behind) M2M-100 model
API hosted on HuggingFace Spaces: https://om107-translation-api.hf.space
"""

import httpx
from typing import Optional, Dict, List
import logging
from functools import lru_cache
import asyncio

from app.config import settings

logger = logging.getLogger(__name__)

# Language code mapping for supported languages
LANGUAGE_CODES = {
    'en': 'eng_Latn',
    'es': 'spa_Latn',
    'fr': 'fra_Latn',
    'de': 'deu_Latn',
    'it': 'ita_Latn',
    'pt': 'por_Latn',
    'ru': 'rus_Cyrl',
    'zh': 'zho_Hans',
    'ja': 'jpn_Jpan',
    'ko': 'kor_Hang',
    'ar': 'arb_Arab',
    'hi': 'hin_Deva',
    'sw': 'swh_Latn',
    'tn': 'tsn_Latn',
}


class TranslationService:
    """Service for translating text using hosted NLLB M2M-100 API"""

    def __init__(self, api_url: str = None):
        """
        Initialize the translation service

        Args:
            api_url: Base URL for the translation API
        """
        self.api_url = api_url or settings.TRANSLATION_API_URL
        self._cache = {}
        self._max_cache_size = 1000
        self._supported_languages: Optional[List[str]] = None

        logger.info(f"Translation service initialized with API: {self.api_url}")
        logger.info("Using hosted NLLB M2M-100 model")

    async def _get_supported_languages(self) -> List[str]:
        """Fetch supported languages from the API"""
        if self._supported_languages is not None:
            return self._supported_languages

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(f"{self.api_url}/languages")
                if response.status_code == 200:
                    data = response.json()
                    self._supported_languages = data.get("languages", [])
                    logger.info(f"Loaded {len(self._supported_languages)} supported languages")
                    return self._supported_languages
        except Exception as e:
            logger.warning(f"Could not fetch languages from API: {e}")

        # Fallback to known languages
        return list(LANGUAGE_CODES.values())

    def _get_nllb_code(self, lang_code: str) -> str:
        """Convert user-friendly code to NLLB code"""
        # Direct mapping
        if lang_code in LANGUAGE_CODES:
            return LANGUAGE_CODES[lang_code]
        # Already NLLB format
        if "_" in lang_code:
            return lang_code
        # Try as-is
        return lang_code

    async def translate(
        self,
        text: str,
        source_lang: str = 'en',
        target_lang: str = 'es',
        max_length: int = 512
    ) -> str:
        """
        Translate text from source language to target language

        Args:
            text: Text to translate
            source_lang: Source language code (e.g., 'en', 'es')
            target_lang: Target language code (e.g., 'es', 'fr')
            max_length: Maximum length of generated translation

        Returns:
            Translated text
        """
        # If source and target are the same, return original text
        if source_lang == target_lang:
            return text

        # Check cache first
        cache_key = f"{source_lang}:{target_lang}:{hash(text)}"
        if cache_key in self._cache:
            logger.debug(f"Cache hit for translation: {text[:50]}...")
            return self._cache[cache_key]

        # Convert to NLLB code
        target_nllb = self._get_nllb_code(target_lang)

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.api_url}/translate",
                    json={"text": text, "target_lang": target_nllb}
                )

                if response.status_code != 200:
                    raise Exception(f"API returned {response.status_code}: {response.text}")

                result = response.json()
                translated_text = result.get("translated_text", "")

                # Cache the result
                self._add_to_cache(cache_key, translated_text)

                return translated_text

        except Exception as e:
            logger.error(f"Translation error: {e}")
            raise

    async def translate_batch(
        self,
        texts: List[str],
        source_lang: str = 'en',
        target_lang: str = 'es',
        max_length: int = 512
    ) -> List[str]:
        """
        Translate multiple texts in batch

        Args:
            texts: List of texts to translate
            source_lang: Source language code
            target_lang: Target language code
            max_length: Maximum length of generated translations

        Returns:
            List of translated texts
        """
        # If source and target are the same, return original texts
        if source_lang == target_lang:
            return texts

        # Convert to NLLB code
        target_nllb = self._get_nllb_code(target_lang)

        translations = []
        for text in texts:
            try:
                translated = await self.translate(text, source_lang, target_nllb, max_length)
                translations.append(translated)
            except Exception as e:
                logger.error(f"Batch translation error for text: {e}")
                translations.append(text)  # Return original on error

        return translations

    async def get_supported_languages(self) -> Dict[str, str]:
        """Get dictionary of supported language codes"""
        languages = await self._get_supported_languages()
        return LANGUAGE_CODES.copy()

    def is_language_supported(self, lang_code: str) -> bool:
        """Check if a language code is supported"""
        # Check our mapping
        if lang_code in LANGUAGE_CODES:
            return True
        # Could check against API if needed
        return True  # Assume supported, let API handle errors

    def _add_to_cache(self, key: str, value: str):
        """Add translation to cache with size management"""
        if len(self._cache) >= self._max_cache_size:
            oldest_key = next(iter(self._cache))
            del self._cache[oldest_key]

        self._cache[key] = value

    def clear_cache(self):
        """Clear translation cache"""
        self._cache.clear()
        logger.info("Translation cache cleared")


# Global translation service instance
translation_service = TranslationService()


# Convenience functions (async)
async def translate_text(text: str, source_lang: str = 'en', target_lang: str = 'es') -> str:
    """Convenience function to translate text"""
    return await translation_service.translate(text, source_lang, target_lang)


async def translate_texts(texts: List[str], source_lang: str = 'en', target_lang: str = 'es') -> List[str]:
    """Convenience function to translate multiple texts"""
    return await translation_service.translate_batch(texts, source_lang, target_lang)