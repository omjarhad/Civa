"""
Translation Service using Meta's NLLB (No Language Left Behind) M2M-100 model
Provides multi-language support for the CIVA platform
"""

from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
from typing import Optional, Dict
import logging
from functools import lru_cache

logger = logging.getLogger(__name__)

# NLLB language code mapping
NLLB_LANGUAGE_CODES = {
    'en': 'eng_Latn',  # English
    'es': 'spa_Latn',  # Spanish
    'fr': 'fra_Latn',  # French
    'de': 'deu_Latn',  # German
    'it': 'ita_Latn',  # Italian
    'pt': 'por_Latn',  # Portuguese
    'ru': 'rus_Cyrl',  # Russian
    'zh': 'zho_Hans',  # Chinese (Simplified)
    'ja': 'jpn_Jpan',  # Japanese
    'ko': 'kor_Hang',  # Korean
    'ar': 'arb_Arab',  # Arabic
    'hi': 'hin_Deva',  # Hindi
    'sw': 'swh_Latn',  # Swahili
    'tn': 'tsn_Latn',  # Tswana
}

class TranslationService:
    """Service for translating text using Meta's NLLB M2M-100 model"""
    
    def __init__(self, model_name: str = "facebook/nllb-200-distilled-600M"):
        """
        Initialize the translation service
        
        Args:
            model_name: HuggingFace model identifier
                       Options:
                       - facebook/nllb-200-distilled-600M (faster, 600M params)
                       - facebook/nllb-200-1.3B (better quality, 1.3B params)
                       - facebook/nllb-200-3.3B (best quality, 3.3B params)
        """
        self.model_name = model_name
        self.model: Optional[AutoModelForSeq2SeqLM] = None
        self.tokenizer: Optional[AutoTokenizer] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._initialized = False
        
        # Add translation cache for speed
        self._cache = {}
        self._max_cache_size = 1000
        
        logger.info(f"Translation service initialized with model: {model_name}")
        logger.info(f"Using device: {self.device}")
        logger.info(f"Translation cache enabled (max size: {self._max_cache_size})")
    
    def _lazy_load(self):
        """Lazy load the model and tokenizer on first use"""
        if self._initialized:
            return
        
        try:
            logger.info(f"Loading NLLB model: {self.model_name}")
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self.model = AutoModelForSeq2SeqLM.from_pretrained(self.model_name)
            self.model.to(self.device)
            self._initialized = True
            logger.info("NLLB model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load NLLB model: {e}")
            raise
    
    def translate(
        self,
        text: str,
        source_lang: str = 'en',
        target_lang: str = 'es',
        max_length: int = 512,  # Default for documents
        fast_mode: bool = False  # Fast mode for chat
    ) -> str:
        """
        Translate text from source language to target language
        
        Args:
            text: Text to translate
            source_lang: Source language code (e.g., 'en', 'es')
            target_lang: Target language code (e.g., 'es', 'fr')
            max_length: Maximum length of generated translation
            fast_mode: Use fast settings for chat (reduced quality but faster)
            
        Returns:
            Translated text
        """
        # If source and target are the same, return original text
        if source_lang == target_lang:
            return text
        
        # Fast mode optimizations for chat
        if fast_mode:
            if len(text) > 500:
                text = text[:500]
            max_length = min(max_length, 128)
        
        # Check cache first
        cache_key = f"{source_lang}:{target_lang}:{hash(text)}"
        if cache_key in self._cache:
            logger.debug(f"Cache hit for translation: {text[:50]}...")
            return self._cache[cache_key]
        
        # Lazy load model on first use
        self._lazy_load()
        
        # Get NLLB language codes
        src_code = NLLB_LANGUAGE_CODES.get(source_lang)
        tgt_code = NLLB_LANGUAGE_CODES.get(target_lang)
        
        if not src_code or not tgt_code:
            raise ValueError(f"Unsupported language pair: {source_lang} -> {target_lang}")
        
        try:
            # Set source language
            self.tokenizer.src_lang = src_code
            
            # Tokenize input
            inputs = self.tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=max_length)
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Get the target language token ID
            forced_bos_token_id = self.tokenizer.convert_tokens_to_ids(tgt_code)
            
            # Choose beam count based on mode
            num_beams = 2 if fast_mode else 5
            
            # Generate translation
            translated_tokens = self.model.generate(
                **inputs,
                forced_bos_token_id=forced_bos_token_id,
                max_length=max_length,
                num_beams=num_beams,
                early_stopping=True,
                do_sample=False,
                use_cache=True
            )
            
            # Decode translation
            translation = self.tokenizer.batch_decode(translated_tokens, skip_special_tokens=True)[0]
            
            # Cache the result
            self._add_to_cache(cache_key, translation)
            
            return translation
            
        except Exception as e:
            logger.error(f"Translation error: {e}")
            raise
    
    def translate_chat(self, text: str, source_lang: str = 'en', target_lang: str = 'es') -> str:
        """Fast translation optimized for chat messages"""
        return self.translate(text, source_lang, target_lang, max_length=128, fast_mode=True)
    
    def translate_batch(
        self,
        texts: list[str],
        source_lang: str = 'en',
        target_lang: str = 'es',
        max_length: int = 512
    ) -> list[str]:
        """
        Translate multiple texts in batch for better performance
        
        Args:
            texts: List of texts to translate
            source_lang: Source language code
            target_lang: Target language code
            max_length: Maximum length of generated translations
            
        Returns:
            List of translated texts
        """
        # Lazy load model on first use
        self._lazy_load()
        
        # Get NLLB language codes
        src_code = NLLB_LANGUAGE_CODES.get(source_lang)
        tgt_code = NLLB_LANGUAGE_CODES.get(target_lang)
        
        if not src_code or not tgt_code:
            raise ValueError(f"Unsupported language pair: {source_lang} -> {target_lang}")
        
        # If source and target are the same, return original texts
        if source_lang == target_lang:
            return texts
        
        try:
            # Set source language
            self.tokenizer.src_lang = src_code
            
            # Tokenize inputs
            inputs = self.tokenizer(texts, return_tensors="pt", padding=True, truncation=True, max_length=max_length)
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Get the target language token ID
            forced_bos_token_id = self.tokenizer.convert_tokens_to_ids(tgt_code)
            
            # Generate translations
            translated_tokens = self.model.generate(
                **inputs,
                forced_bos_token_id=forced_bos_token_id,
                max_length=max_length,
                num_beams=5,
                early_stopping=True
            )
            
            # Decode translations
            translations = self.tokenizer.batch_decode(translated_tokens, skip_special_tokens=True)
            
            return translations
            
        except Exception as e:
            logger.error(f"Batch translation error: {e}")
            raise
    
    def get_supported_languages(self) -> Dict[str, str]:
        """Get dictionary of supported language codes and their NLLB codes"""
        return NLLB_LANGUAGE_CODES.copy()
    
    def is_language_supported(self, lang_code: str) -> bool:
        """Check if a language code is supported"""
        return lang_code in NLLB_LANGUAGE_CODES
    
    def _add_to_cache(self, key: str, value: str):
        """Add translation to cache with size management"""
        if len(self._cache) >= self._max_cache_size:
            # Remove oldest entry (simple FIFO)
            oldest_key = next(iter(self._cache))
            del self._cache[oldest_key]
        
        self._cache[key] = value
    
    def clear_cache(self):
        """Clear translation cache"""
        self._cache.clear()
        logger.info("Translation cache cleared")


# Global translation service instance
translation_service = TranslationService()


# Convenience functions
def translate_text(text: str, source_lang: str = 'en', target_lang: str = 'es') -> str:
    """Convenience function to translate text"""
    return translation_service.translate(text, source_lang, target_lang)


def translate_texts(texts: list[str], source_lang: str = 'en', target_lang: str = 'es') -> list[str]:
    """Convenience function to translate multiple texts"""
    return translation_service.translate_batch(texts, source_lang, target_lang)
