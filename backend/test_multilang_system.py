"""
Test Multi-Language System
Test both backend translation and chat API with language support
"""

import os
import sys
from dotenv import load_dotenv
import asyncio

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.translation_service import translation_service
from app.services.langchain_service import langchain_service

load_dotenv()

async def test_multilang_system():
    print("="*60)
    print("🌍 Multi-Language System Test")
    print("="*60)
    
    # Test 1: Direct Translation Service
    print("\n📋 Test 1: Direct Translation Service")
    print("-" * 40)
    
    test_phrases = [
        "Hello! How can I assist you today?",
        "Welcome to CIVA Platform",
        "Generate Document",
        "ISO Standards Guide",
        "Quality Management System"
    ]
    
    languages = ['hi', 'es', 'fr', 'de']
    
    for phrase in test_phrases:
        print(f"\n📝 Original: {phrase}")
        for lang in languages:
            try:
                translated = translation_service.translate(
                    text=phrase,
                    source_lang='en',
                    target_lang=lang
                )
                print(f"   {lang.upper()}: {translated}")
            except Exception as e:
                print(f"   {lang.upper()}: ❌ Error - {e}")
    
    # Test 2: Chat API with Language Support
    print("\n\n📋 Test 2: Chat API with Language Support")
    print("-" * 40)
    
    test_questions = [
        "What is ISO 27001?",
        "How do I implement quality management?",
        "Explain information security standards"
    ]
    
    for question in test_questions:
        print(f"\n❓ Question: {question}")
        
        # Test Hindi response
        try:
            # Simulate the chat API flow with language
            print("🔄 Generating Hindi response...")
            
            # First translate question to English (if needed)
            english_question = question  # Already in English
            
            # Generate response in English
            english_response = await langchain_service.generate_chat_response(
                message=english_question,
                history=[],
                context="ISO Standards consultation"
            )
            
            # Translate response to Hindi
            hindi_response = translation_service.translate(
                text=english_response,
                source_lang='en',
                target_lang='hi'
            )
            
            print(f"🌐 Hindi Response: {hindi_response[:200]}...")
            
        except Exception as e:
            print(f"❌ Error generating Hindi response: {e}")
    
    # Test 3: Batch Translation
    print("\n\n📋 Test 3: Batch Translation")
    print("-" * 40)
    
    ui_elements = [
        "New Chat",
        "Send Message", 
        "Loading...",
        "Error",
        "Success",
        "Settings",
        "Language Settings"
    ]
    
    try:
        print("🔄 Translating UI elements to Hindi...")
        hindi_translations = translation_service.translate_batch(
            texts=ui_elements,
            source_lang='en',
            target_lang='hi'
        )
        
        for original, translated in zip(ui_elements, hindi_translations):
            print(f"   {original} → {translated}")
            
    except Exception as e:
        print(f"❌ Batch translation error: {e}")
    
    print("\n" + "="*60)
    print("✅ Multi-Language System Test Complete!")
    print("="*60)

if __name__ == "__main__":
    asyncio.run(test_multilang_system())