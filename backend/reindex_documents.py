"""
Re-index all documents with improved chunking strategy
Run this after changing chunk_size to re-process existing documents
"""

import asyncio
from app.services.rag_service import rag_service
from app.database import get_db
from sqlalchemy.orm import Session
from app.models.document import Document as DBDocument
from app.utils.text_processor import extract_text_from_file
import os

async def reindex_all_documents():
    """Re-index all documents in the database"""
    print("🔄 Starting document re-indexing...")
    
    # Get database session
    db = next(get_db())
    
    try:
        # Get all documents from database
        documents = db.query(DBDocument).all()
        print(f"📚 Found {len(documents)} documents to re-index")
        
        success_count = 0
        error_count = 0
        
        for doc in documents:
            try:
                print(f"\n📄 Processing: {doc.name}")
                
                # Check if file exists
                if not os.path.exists(doc.file_path):
                    print(f"⚠️  File not found: {doc.file_path}")
                    error_count += 1
                    continue
                
                # Extract text from file
                content = extract_text_from_file(doc.file_path, doc.mime_type)
                
                if not content or len(content.strip()) < 10:
                    print(f"⚠️  No content extracted from {doc.name}")
                    error_count += 1
                    continue
                
                # Delete old chunks
                print(f"🗑️  Deleting old chunks for {doc.id}")
                await rag_service.delete_document(doc.id)
                
                # Re-add with new chunking
                print(f"➕ Adding document with new chunking strategy")
                result = await rag_service.add_document(
                    document_id=doc.id,
                    content=content,
                    metadata={
                        'filename': doc.name,
                        'category': doc.category,
                        'mime_type': doc.mime_type,
                        'user_id': doc.user_id
                    }
                )
                
                if result['success']:
                    print(f"✅ Re-indexed {doc.name} - {result['chunks_created']} chunks created")
                    success_count += 1
                else:
                    print(f"❌ Failed to re-index {doc.name}: {result.get('error')}")
                    error_count += 1
                    
            except Exception as e:
                print(f"❌ Error processing {doc.name}: {str(e)}")
                error_count += 1
        
        print(f"\n{'='*60}")
        print(f"✅ Re-indexing complete!")
        print(f"📊 Success: {success_count} documents")
        print(f"❌ Errors: {error_count} documents")
        print(f"{'='*60}")
        
        # Show stats
        stats = await rag_service.get_stats()
        print(f"\n📈 Vector Store Stats:")
        print(f"   Total documents: {stats.get('total_documents', 0)}")
        print(f"   Total chunks: {stats.get('total_chunks', 0)}")
        
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Document Re-indexing Tool")
    print("="*60)
    print("This will re-process all documents with the new chunking strategy")
    print("Smaller chunks = More precise search results")
    print("="*60)
    
    response = input("\n⚠️  Continue? (yes/no): ")
    if response.lower() in ['yes', 'y']:
        asyncio.run(reindex_all_documents())
    else:
        print("❌ Cancelled")
