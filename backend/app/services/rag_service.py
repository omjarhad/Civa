from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import PromptTemplate
from app.config import settings
from typing import List, Dict, Optional
import os
import logging
import hashlib
import json
from functools import lru_cache

# Try to import ChromaDB, but make it optional
try:
    from langchain_community.vectorstores import Chroma
    CHROMADB_AVAILABLE = True
except ImportError:
    CHROMADB_AVAILABLE = False
    logger = logging.getLogger(__name__)
    logger.warning("ChromaDB not available - RAG features will be disabled")

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self):
        try:
            self.embeddings = OpenAIEmbeddings(
                openai_api_key=settings.OPENAI_API_KEY
            )
            self.llm = ChatOpenAI(
                model=settings.OPENAI_MODEL,
                temperature=0.7,
                openai_api_key=settings.OPENAI_API_KEY
            )
            self.persist_directory = "./chroma_db"
            self.text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=1000,
                chunk_overlap=100,
                length_function=len,
                separators=["\n\n", "\n", ". ", "! ", "? "],
                keep_separator=True
            )
            
            self.vectorstore = None
            if CHROMADB_AVAILABLE:
                self._initialize_vectorstore()
            else:
                logger.warning("ChromaDB not available - RAG features disabled")
        except Exception as e:
            logger.error(f"Failed to initialize RAG service: {e}")
            # Don't raise - allow service to start without RAG
            self.vectorstore = None
    
    def _initialize_vectorstore(self):
        """Initialize ChromaDB vector store"""
        if not CHROMADB_AVAILABLE:
            logger.warning("ChromaDB not available")
            return
            
        print(f"🔧 _initialize_vectorstore called")
        print(f"🔧 persist_directory: {self.persist_directory}")
        print(f"🔧 Directory exists: {os.path.exists(self.persist_directory)}")
        
        try:
            logger.info(f"Initializing ChromaDB at {self.persist_directory}")
            print(f"🔧 Creating Chroma instance...")
            
            # Always create/load the vector store
            self.vectorstore = Chroma(
                persist_directory=self.persist_directory,
                embedding_function=self.embeddings
            )
            
            print(f"✅ Chroma instance created: {self.vectorstore}")
            
            if os.path.exists(self.persist_directory):
                logger.info("✅ Loaded existing ChromaDB vector store")
                print("✅ Loaded existing ChromaDB vector store")
            else:
                logger.info("✅ Created new ChromaDB vector store")
                print("✅ Created new ChromaDB vector store")
                
            # Test the connection
            try:
                count = self.vectorstore._collection.count()
                logger.info(f"✅ ChromaDB initialized successfully with {count} chunks")
                print(f"✅ ChromaDB initialized successfully with {count} chunks")
            except Exception as test_error:
                logger.warning(f"ChromaDB created but test failed: {test_error}")
                print(f"⚠️  ChromaDB created but test failed: {test_error}")
                
        except Exception as e:
            logger.error(f"❌ CRITICAL: Error initializing vector store: {str(e)}")
            print(f"❌ CRITICAL: Error initializing vector store: {str(e)}")
            logger.error(f"Error type: {type(e).__name__}")
            print(f"❌ Error type: {type(e).__name__}")
            import traceback
            logger.error(f"Traceback: {traceback.format_exc()}")
            print(f"❌ Traceback: {traceback.format_exc()}")
            self.vectorstore = None

    async def add_document(
        self, 
        document_id: str, 
        content: str, 
        metadata: Dict = None
    ) -> Dict:
        """
        Add a document to the vector store
        
        Args:
            document_id: Unique document identifier
            content: Document text content
            metadata: Additional metadata (filename, category, etc.)
        
        Returns:
            bool: Success status
        """
        try:
            print(f"🔧 add_document called for {document_id}")
            print(f"🔧 self.vectorstore = {self.vectorstore}")
            print(f"🔧 self.vectorstore is None: {self.vectorstore is None}")
            
            if self.vectorstore is None:
                logger.error("Vector store not initialized")
                print("❌ Vector store check failed!")
                return {"success": False, "error": "Vector store not initialized", "chunks_created": 0}
            
            # Split document into chunks
            chunks = self.text_splitter.split_text(content)
            
            # Log chunking info for debugging
            logger.info(f"Document {document_id} split into {len(chunks)} chunks")
            for i, chunk in enumerate(chunks[:3]):  # Log first 3 chunks
                logger.info(f"Chunk {i} preview: {chunk[:100]}...")
            
            # Prepare metadata for each chunk
            chunk_metadata = metadata or {}
            chunk_metadata['document_id'] = document_id
            
            # Create metadata for each chunk with preview
            metadatas = [
                {
                    **chunk_metadata, 
                    'chunk_index': i,
                    'chunk_preview': chunks[i][:100]  # First 100 chars for preview
                }
                for i in range(len(chunks))
            ]
            
            # Add to vector store
            self.vectorstore.add_texts(
                texts=chunks,
                metadatas=metadatas
            )
            
            # Persist changes
            self.vectorstore.persist()
            
            logger.info(f"Added document {document_id} with {len(chunks)} chunks")
            return {"success": True, "chunks_created": len(chunks)}
            
        except Exception as e:
            logger.error(f"Error adding document to vector store: {str(e)}")
            return {"success": False, "error": str(e)}
    
    async def delete_document(self, document_id: str, user_id: str = None) -> bool:
        """
        Delete a document from the vector store
        
        Args:
            document_id: Document identifier to delete
            user_id: User ID to verify ownership (optional)
        
        Returns:
            bool: Success status
        """
        try:
            if self.vectorstore is None:
                logger.warning("Vector store not initialized")
                return False
            
            logger.info(f"Attempting to delete document {document_id} from vector store")
            
            # Get all documents with this document_id first
            try:
                collection = self.vectorstore._collection
                
                # Build where clause - ChromaDB requires $and for multiple conditions
                if user_id:
                    where_clause = {
                        "$and": [
                            {"document_id": {"$eq": document_id}},
                            {"user_id": {"$eq": user_id}}
                        ]
                    }
                else:
                    where_clause = {"document_id": {"$eq": document_id}}
                
                results = collection.get(where=where_clause)
                
                if results and 'ids' in results and len(results['ids']) > 0:
                    # Delete by IDs
                    collection.delete(ids=results['ids'])
                    logger.info(f"Deleted {len(results['ids'])} chunks for document {document_id}")
                    return True
                else:
                    logger.warning(f"No chunks found for document {document_id} or access denied")
                    return False
                    
            except Exception as delete_error:
                logger.error(f"Error during deletion: {delete_error}")
                return False
            
        except Exception as e:
            logger.error(f"Error deleting document: {str(e)}")
            return False
    
    async def search_documents(
        self, 
        query: str, 
        k: int = 5,
        filter_metadata: Dict = None,
        min_score: float = 0.5  # Lower threshold for better results
    ) -> List[Dict]:
        """
        Semantic search across documents with optimized performance
        
        Args:
            query: Search query
            k: Number of results to return
            filter_metadata: Optional metadata filters
            min_score: Minimum similarity score (0-1) to include results
        
        Returns:
            List of relevant document chunks with metadata and scores
        """
        try:
            if self.vectorstore is None:
                return []
            
            # Direct search without over-fetching
            if filter_metadata:
                results = self.vectorstore.similarity_search_with_score(
                    query,
                    k=k,
                    filter=filter_metadata
                )
            else:
                results = self.vectorstore.similarity_search_with_score(query, k=k)
            
            # Format results with scores
            formatted_results = []
            for doc, score in results:
                # Convert distance to similarity score (lower distance = higher similarity)
                similarity_score = 1 / (1 + score)
                
                # Only include results above minimum threshold
                if similarity_score >= min_score:
                    formatted_results.append({
                        'content': doc.page_content,
                        'metadata': doc.metadata,
                        'document_id': doc.metadata.get('document_id'),
                        'filename': doc.metadata.get('filename'),
                        'category': doc.metadata.get('category'),
                        'score': similarity_score
                    })
            
            # Sort by score descending and return all good results
            formatted_results.sort(key=lambda x: x['score'], reverse=True)
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Error searching documents: {str(e)}")
            return []

    async def chat_with_documents(
        self, 
        question: str, 
        chat_history: List[Dict] = None,
        filter_metadata: Dict = None
    ) -> Dict:
        """
        Chat with documents using RAG
        
        Args:
            question: User's question
            chat_history: Previous conversation for context
            filter_metadata: Metadata filters (e.g., user_id)
        
        Returns:
            AI-generated answer based on document content
        """
        try:
            if self.vectorstore is None:
                return {
                    "answer": "Vector store not initialized. Please upload documents first.",
                    "sources": []
                }
            
            # Create retriever with metadata filtering
            search_kwargs = {"k": 5}
            if filter_metadata:
                search_kwargs["filter"] = filter_metadata
            
            retriever = self.vectorstore.as_retriever(
                search_kwargs=search_kwargs
            )
            
            # Create custom prompt
            prompt_template = """You are an expert document analyst. Use the following pieces of context from the documents to answer the question. 
If you don't know the answer based on the context, say so - don't make up information.

Context from documents:
{context}

Question: {question}

Provide a detailed, helpful answer based on the document content. Include specific references to the documents when relevant.

Answer:"""
            
            PROMPT = PromptTemplate(
                template=prompt_template,
                input_variables=["context", "question"]
            )
            
            # Create QA chain
            qa_chain = RetrievalQA.from_chain_type(
                llm=self.llm,
                chain_type="stuff",
                retriever=retriever,
                return_source_documents=True,
                chain_type_kwargs={"prompt": PROMPT}
            )
            
            # Get answer
            result = qa_chain({"query": question})
            
            # Format response with sources
            answer = result['result']
            sources = result.get('source_documents', [])
            
            source_list = []
            seen_docs = set()
            for doc in sources:
                doc_id = doc.metadata.get('document_id')
                filename = doc.metadata.get('filename', 'Unknown')
                if doc_id and doc_id not in seen_docs:
                    source_list.append({
                        "document_id": doc_id,
                        "filename": filename,
                        "category": doc.metadata.get('category', 'General')
                    })
                    seen_docs.add(doc_id)
            
            return {
                "answer": answer,
                "sources": source_list
            }
            
        except Exception as e:
            logger.error(f"Error in chat_with_documents: {str(e)}")
            return {
                "answer": f"Error processing your question: {str(e)}",
                "sources": []
            }
    
    async def summarize_document(self, document_id: str) -> str:
        """
        Generate a summary of a specific document
        
        Args:
            document_id: Document identifier
        
        Returns:
            AI-generated summary
        """
        try:
            if self.vectorstore is None:
                return "Vector store not initialized"
            
            # Retrieve all chunks for this document
            results = self.vectorstore.similarity_search(
                "",
                k=100,
                filter={"document_id": document_id}
            )
            
            if not results:
                return "Document not found in vector store"
            
            # Combine chunks
            full_content = "\n\n".join([doc.page_content for doc in results])
            
            # Generate summary
            summary_prompt = f"""Provide a comprehensive summary of the following document:

{full_content[:4000]}  # Limit to avoid token limits

Summary:"""
            
            messages = [
                {"role": "system", "content": "You are an expert document analyst. Provide clear, concise summaries."},
                {"role": "user", "content": summary_prompt}
            ]
            
            result = await self.llm.ainvoke(messages)
            return result.content
            
        except Exception as e:
            logger.error(f"Error generating summary: {str(e)}")
            return f"Error generating summary: {str(e)}"
    
    async def get_stats(self) -> Dict:
        """Get vector store statistics"""
        try:
            if self.vectorstore is None:
                return {"status": "not_initialized"}
            
            # Get collection stats
            collection = self.vectorstore._collection
            count = collection.count()
            
            # Count unique documents
            all_docs = collection.get()
            unique_docs = set()
            if all_docs and 'metadatas' in all_docs:
                for metadata in all_docs['metadatas']:
                    if metadata and 'document_id' in metadata:
                        unique_docs.add(metadata['document_id'])
            
            return {
                "status": "active",
                "total_documents": len(unique_docs),
                "total_chunks": count,
                "persist_directory": self.persist_directory,
                "collection_name": "default"
            }
        except Exception as e:
            logger.error(f"Error getting stats: {str(e)}")
            return {"status": "error", "message": str(e)}
    
    async def list_user_documents(self, user_id: str) -> List[Dict]:
        """List all documents for a specific user"""
        try:
            if self.vectorstore is None:
                return []
            
            # Get all documents from ChromaDB
            collection = self.vectorstore._collection
            all_docs = collection.get()
            
            # Group by document_id and filter by user_id
            documents = {}
            if all_docs and 'metadatas' in all_docs:
                for metadata in all_docs['metadatas']:
                    if metadata and metadata.get('user_id') == user_id:
                        doc_id = metadata.get('document_id')
                        if doc_id and doc_id not in documents:
                            documents[doc_id] = {
                                "id": doc_id,
                                "name": metadata.get('filename', 'Unknown'),
                                "category": metadata.get('category', 'General'),
                                "mime_type": metadata.get('mime_type'),
                                "user_id": user_id,
                                "created_at": metadata.get('created_at', ''),
                                "updated_at": metadata.get('updated_at', ''),
                                "file_path": doc_id,  # Use doc_id as file_path
                                "size": None
                            }
            
            return list(documents.values())
        except Exception as e:
            logger.error(f"Error listing user documents: {str(e)}")
            return []

# Global instance
rag_service = RAGService()
