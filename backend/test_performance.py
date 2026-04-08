"""
Test Performance Improvements
Test both chat speed and translation speed
"""

import os
import sys
import time
import asyncio
from dotenv import load_dotenv

# Add the app directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.services.langchain_service import langchain_service
from app.services.translation_service import translation_service

load_dotenv()

async def test_chat_performance():
    print("="*60)
    print("🚀 Chat Performance Test")
    print("="*60)
    
    test_questions = [
        "What is ISO 27001?",
        "How do I implement quality management?",
        "Explain information security standards",
        "What are the key requirements for ISO 9001?",
        "How to conduct an internal audit?"
    ]
    
    total_time = 0
    
    for i, question in enumerate(test_questions, 1):
        print(f"\n📝 Question {i}: {question}")
        
        start_time = time.time()
        
        try:
            response = await langchain_service.generate_chat_response(
                message=question,
                history=[],
                context="ISO Standards consultation"
            )
            
            end_time = time.time()
            response_time = end_time - start_time
            total_time += response_time
            
            print(f"⏱️  Response time: {response_time:.2f} seconds")
            print(f"💬 Response: {response[:100]}...")
            
        except Exception as e:
            print(f"❌ Error: {e}")
    
    avg_time = total_time / len(test_questions)
    print(f"\n📊 Average response time: {avg_time:.2f} seconds")
    print(f"📊 Total time: {total_time:.2f} seconds")

def test_translation_performance():
    print("\n" + "="*60)
    print("🌍 Translation Performance Test")
    print("="*60)
    
    test_texts = [
        "Hello! How can I assist you today?",
        "What is ISO 27001?",
        "Quality management system",
        "Information security standards",
        "Internal audit procedures"
    ]
    
    languages = ['hi', 'es', 'fr']
    
    for lang in languages:
        print(f"\n🔄 Testing English to {lang.upper()}")
        
        total_time = 0
        
        for text in test_texts:
            start_time = time.time()
            
            try:
                translated = translation_service.translate(
                    text=text,
                    source_lang='en',
                    target_lang=lang
                )
                
                end_time = time.time()
                translation_time = end_time - start_time
                total_time += translation_time
                
                print(f"   {text} → {translated} ({translation_time:.2f}s)")
                
            except Exception as e:
                print(f"   ❌ Error translating '{text}': {e}")
        
        avg_time = total_time / len(test_texts)
        print(f"   📊 Average translation time: {avg_time:.2f} seconds")

async def test_combined_performance():
    print("\n" + "="*60)
    print("🔥 Combined Chat + Translation Test")
    print("="*60)
    
    question = "What is ISO 27001?"
    target_lang = 'hi'
    
    print(f"📝 Question: {question}")
    print(f"🌐 Target language: {target_lang}")
    
    start_time = time.time()
    
    try:
        # Generate English response
        english_response = await langchain_service.generate_chat_response(
            message=question,
            history=[],
            context="ISO Standards consultation"
        )
        
        # Translate to Hindi
        hindi_response = translation_service.translate(
            text=english_response,
            source_lang='en',
            target_lang=target_lang
        )
        
        end_time = time.time()
        total_time = end_time - start_time
        
        print(f"\n💬 English Response: {english_response[:100]}...")
        print(f"🌐 Hindi Response: {hindi_response[:100]}...")
        print(f"⏱️  Total time: {total_time:.2f} seconds")
        
    except Exception as e:
        print(f"❌ Error: {e}")

async def main():
    print("🧪 CIVA Performance Test Suite")
    
    # Test chat performance
    await test_chat_performance()
    
    # Test translation performance
    test_translation_performance()
    
    # Test combined performance
    await test_combined_performance()
    
    print("\n" + "="*60)
    print("✅ Performance tests completed!")
    print("="*60)

if __name__ == "__main__":
    asyncio.run(main())