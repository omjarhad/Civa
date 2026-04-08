"""
Cleanup orphaned chunks in ChromaDB
Run this to remove chunks from deleted documents
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def get_chromadb():
    """Initialize ChromaDB connection"""
    embeddings = OpenAIEmbeddings(openai_api_key=os.getenv("OPENAI_API_KEY"))
    vectorstore = Chroma(
        persist_directory="./chroma_db",
        embedding_function=embeddings
    )
    return vectorstore

def show_all_documents():
    """Show all documents in ChromaDB"""
    print("📚 Documents in ChromaDB:")
    print("="*60)
    
    vectorstore = get_chromadb()
    collection = vectorstore._collection
    all_chunks = collection.get()
    
    if not all_chunks or 'metadatas' not in all_chunks:
        print("✅ No chunks in vector store")
        return
    
    # Group by document_id
    doc_chunks = {}
    for i, metadata in enumerate(all_chunks['metadatas']):
        if metadata and 'document_id' in metadata:
            doc_id = metadata['document_id']
            filename = metadata.get('filename', 'Unknown')
            
            if doc_id not in doc_chunks:
                doc_chunks[doc_id] = {
                    'filename': filename,
                    'chunks': []
                }
            doc_chunks[doc_id]['chunks'].append(all_chunks['ids'][i])
    
    print(f"\nTotal chunks: {len(all_chunks['ids'])}")
    print(f"Unique documents: {len(doc_chunks)}\n")
    
    for i, (doc_id, info) in enumerate(doc_chunks.items(), 1):
        print(f"{i}. {info['filename']}")
        print(f"   ID: {doc_id}")
        print(f"   Chunks: {len(info['chunks'])}")
        print()
    
    return doc_chunks

def delete_document_by_id(doc_id):
    """Delete a specific document by ID"""
    vectorstore = get_chromadb()
    collection = vectorstore._collection
    
    # Get chunks for this document
    results = collection.get(where={"document_id": doc_id})
    
    if results and 'ids' in results and len(results['ids']) > 0:
        print(f"🗑️  Deleting {len(results['ids'])} chunks...")
        collection.delete(ids=results['ids'])
        print("✅ Document deleted!")
        return True
    else:
        print("❌ Document not found")
        return False

def delete_all_chunks():
    """Nuclear option: Delete ALL chunks from ChromaDB"""
    print("⚠️  WARNING: This will delete ALL chunks from ChromaDB!")
    response = input("Are you sure? Type 'DELETE ALL' to confirm: ")
    
    if response != "DELETE ALL":
        print("❌ Cancelled")
        return
    
    try:
        vectorstore = get_chromadb()
        collection = vectorstore._collection
        all_chunks = collection.get()
        
        if all_chunks and 'ids' in all_chunks:
            print(f"🗑️  Deleting {len(all_chunks['ids'])} chunks...")
            collection.delete(ids=all_chunks['ids'])
            print("✅ All chunks deleted!")
        else:
            print("✅ No chunks to delete")
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("🧹 ChromaDB Cleanup Tool")
    print("="*60)
    print("1. Show all documents")
    print("2. Delete specific document")
    print("3. Delete ALL chunks (nuclear option)")
    print("="*60)
    
    choice = input("\nChoose option (1, 2, or 3): ")
    
    if choice == "1":
        show_all_documents()
        
    elif choice == "2":
        doc_chunks = show_all_documents()
        if doc_chunks:
            doc_id = input("\nEnter document ID to delete: ").strip()
            if doc_id in doc_chunks:
                delete_document_by_id(doc_id)
            else:
                print("❌ Invalid document ID")
                
    elif choice == "3":
        delete_all_chunks()
        
    else:
        print("❌ Invalid choice")
