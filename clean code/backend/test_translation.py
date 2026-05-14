"""
Test script for NLLB M2M-100 translation service
"""

import asyncio
from app.services.translation_service import translation_service

def test_single_translation():
    """Test single text translation"""
    print("\n=== Testing Single Translation ===")
    
    test_cases = [
        ("Hello, world!", "en", "es"),
        ("How are you?", "en", "fr"),
        ("Good morning", "en", "de"),
        ("Thank you", "en", "ja"),
    ]
    
    for text, src, tgt in test_cases:
        try:
            result = translation_service.translate(text, src, tgt)
            print(f"✓ {src} -> {tgt}: '{text}' => '{result}'")
        except Exception as e:
            print(f"✗ {src} -> {tgt}: Error - {e}")

def test_batch_translation():
    """Test batch translation"""
    print("\n=== Testing Batch Translation ===")
    
    texts = [
        "Hello",
        "Goodbye",
        "Thank you",
        "Please",
        "Yes",
        "No"
    ]
    
    try:
        results = translation_service.translate_batch(texts, "en", "es")
        print(f"✓ Translated {len(texts)} texts:")
        for original, translated in zip(texts, results):
            print(f"  '{original}' => '{translated}'")
    except Exception as e:
        print(f"✗ Batch translation error: {e}")

def test_multiple_languages():
    """Test translation across multiple languages"""
    print("\n=== Testing Multiple Languages ===")
    
    text = "Welcome to CIVA Platform"
    languages = ["es", "fr", "de", "it", "pt", "ru", "zh", "ja", "ko", "ar", "hi"]
    
    for lang in languages:
        try:
            result = translation_service.translate(text, "en", lang)
            print(f"✓ {lang}: {result}")
        except Exception as e:
            print(f"✗ {lang}: Error - {e}")

def test_supported_languages():
    """Test getting supported languages"""
    print("\n=== Supported Languages ===")
    
    languages = translation_service.get_supported_languages()
    print(f"Total supported languages: {len(languages)}")
    for code, nllb_code in languages.items():
        print(f"  {code} -> {nllb_code}")

def test_iso_document_translation():
    """Test translating ISO-related content"""
    print("\n=== Testing ISO Document Translation ===")
    
    iso_text = """
    ISO 27001 is an international standard for information security management.
    It provides requirements for establishing, implementing, maintaining and 
    continually improving an information security management system (ISMS).
    """
    
    target_languages = ["es", "fr", "de"]
    
    for lang in target_languages:
        try:
            result = translation_service.translate(iso_text.strip(), "en", lang)
            print(f"\n✓ Translation to {lang}:")
            print(f"  {result[:200]}...")
        except Exception as e:
            print(f"✗ {lang}: Error - {e}")

def main():
    """Run all tests"""
    print("=" * 60)
    print("CIVA Translation Service Test Suite")
    print("Using NLLB M2M-100 Model")
    print("=" * 60)
    
    try:
        # Test supported languages first
        test_supported_languages()
        
        # Test single translations
        test_single_translation()
        
        # Test batch translation
        test_batch_translation()
        
        # Test multiple languages
        test_multiple_languages()
        
        # Test ISO document translation
        test_iso_document_translation()
        
        print("\n" + "=" * 60)
        print("✓ All tests completed!")
        print("=" * 60)
        
    except Exception as e:
        print(f"\n✗ Test suite failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
