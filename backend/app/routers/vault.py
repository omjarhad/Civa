from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends, Header
from app.models.vault import (
    DocumentUploadResponse,
    DocumentSearchRequest,
    DocumentSearchResponse,
    DocumentChatRequest,
    DocumentChatResponse
)
from app.services.rag_service import rag_service
from app.services.mongodb_users import mongodb_user_service
from app.utils.text_processor import clean_extracted_text
from typing import Optional
import logging
import uuid

logger = logging.getLogger(__name__)
router = APIRouter()

# Authentication dependency
async def get_current_user(authorization: Optional[str] = Header(None)):
    """Get current user from JWT token"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    payload = mongodb_user_service.verify_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    user = mongodb_user_service.get_user_by_id(payload['user_id'])
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    document_id: Optional[str] = Form(None),
    category: Optional[str] = Form("General"),
    current_user: dict = Depends(get_current_user)
):
    """Upload a document and index it in the vector store (user-specific)"""
    try:
        # Read file content
        content_bytes = await file.read()
        
        # Generate document ID if not provided
        if not document_id:
            import uuid
            document_id = f"doc-{uuid.uuid4()}"
        
        # Extract text based on file type
        try:
            if file.content_type == 'application/pdf':
                # For PDF files, extract text with better formatting
                try:
                    # Try pdfplumber first (better layout preservation)
                    import pdfplumber
                    import io
                    pdf_file = io.BytesIO(content_bytes)
                    text_content = ""
                    
                    with pdfplumber.open(pdf_file) as pdf:
                        for page in pdf.pages:
                            # Extract text with layout preservation
                            page_text = page.extract_text(layout=True)
                            if page_text:
                                text_content += page_text + "\n\n"
                    
                    # Clean the extracted text for better formatting
                    content = clean_extracted_text(text_content)
                    
                except ImportError:
                    # Fallback to PyPDF2 if pdfplumber not installed
                    try:
                        import PyPDF2
                        import io
                        pdf_file = io.BytesIO(content_bytes)
                        pdf_reader = PyPDF2.PdfReader(pdf_file)
                        text_content = ""
                        for page in pdf_reader.pages:
                            page_text = page.extract_text()
                            text_content += page_text + "\n\n"
                        content = clean_extracted_text(text_content)
                    except Exception:
                        # Last resort: basic decode
                        content = content_bytes.decode('utf-8', errors='ignore')
                        
                except Exception as pdf_error:
                    logger.warning(f"PDF extraction failed: {pdf_error}, using basic decode")
                    content = content_bytes.decode('utf-8', errors='ignore')
            else:
                # For text files, decode directly
                content = content_bytes.decode('utf-8', errors='ignore')
        except Exception as decode_error:
            logger.error(f"Failed to extract text: {decode_error}")
            raise HTTPException(status_code=400, detail=f"Failed to extract text from file: {str(decode_error)}")
        
        # Check if we got any content
        if not content or len(content.strip()) < 10:
            raise HTTPException(status_code=400, detail="No text content could be extracted from the file")
        
        # Add document to RAG service with user_id
        result = await rag_service.add_document(
            document_id=document_id,
            content=content,
            metadata={
                "user_id": current_user['id'],  # Add user ownership
                "user_email": current_user['email'],
                "filename": file.filename,
                "category": category,
                "mime_type": file.content_type
            }
        )
        
        # Check if result is a dict (success or error)
        if isinstance(result, dict):
            if not result.get("success", False):
                raise HTTPException(
                    status_code=500, 
                    detail=result.get("error", "Failed to index document")
                )
            chunks_created = result.get("chunks_created", 0)
        else:
            # Fallback for old boolean return
            chunks_created = 0
        
        return DocumentUploadResponse(
            message="Document uploaded and indexed successfully",
            document_id=document_id,
            filename=file.filename,
            chunks_created=chunks_created,
            success=True
        )
    except Exception as e:
        logger.error(f"Error uploading document: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error uploading document: {str(e)}")

@router.post("/search", response_model=DocumentSearchResponse)
async def search_documents(
    request: DocumentSearchRequest,
    current_user: dict = Depends(get_current_user)
):
    """Search documents using semantic search (user-specific)"""
    try:
        # Add user_id filter to only search user's documents
        filter_metadata = request.filter_metadata or {}
        filter_metadata['user_id'] = current_user['id']
        
        results = await rag_service.search_documents(
            query=request.query,
            k=request.top_k,
            filter_metadata=filter_metadata
        )
        
        return DocumentSearchResponse(
            results=results,
            total=len(results)
        )
        
    except Exception as e:
        logger.error(f"Error searching documents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error searching documents: {str(e)}")

@router.post("/chat", response_model=DocumentChatResponse)
async def chat_with_documents(
    request: DocumentChatRequest,
    current_user: dict = Depends(get_current_user)
):
    """Chat with documents using RAG (user-specific)"""
    try:
        # Filter to only user's documents
        result = await rag_service.chat_with_documents(
            question=request.question,
            chat_history=request.conversation_history or [],
            filter_metadata={'user_id': current_user['id']}
        )
        
        return DocumentChatResponse(
            answer=result["answer"],
            sources=result.get("sources", [])
        )
        
    except Exception as e:
        logger.error(f"Error chatting with documents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error chatting with documents: {str(e)}")

@router.post("/summary/{document_id}")
async def summarize_document(document_id: str):
    """Generate a summary for a specific document"""
    try:
        summary = await rag_service.summarize_document(document_id)
        
        return {
            "document_id": document_id,
            "summary": summary
        }
        
    except Exception as e:
        logger.error(f"Error summarizing document: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error summarizing document: {str(e)}")

@router.delete("/documents/{document_id}")
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete document from vector store (user-specific)"""
    try:
        # Verify document belongs to user before deleting
        success = await rag_service.delete_document(
            document_id,
            user_id=current_user['id']
        )
        
        if success:
            return {
                "message": "Document deleted successfully",
                "document_id": document_id
            }
        else:
            raise HTTPException(status_code=404, detail="Document not found or access denied")
            
    except Exception as e:
        logger.error(f"Error deleting document: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting document: {str(e)}")

@router.get("/stats")
async def get_stats():
    """Get vector store statistics"""
    try:
        stats = await rag_service.get_stats()
        return stats
    except Exception as e:
        logger.error(f"Error getting stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting stats: {str(e)}")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "vault", "rag_enabled": True}

@router.get("/documents")
async def list_documents(current_user: dict = Depends(get_current_user)):
    """List all documents for the current user"""
    try:
        # Get documents from ChromaDB filtered by user_id
        documents = await rag_service.list_user_documents(current_user['id'])
        
        return {
            "documents": documents,
            "total": len(documents)
        }
    except Exception as e:
        logger.error(f"Error listing documents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error listing documents: {str(e)}")
