from fastapi import APIRouter, HTTPException
from app.models.document import DocumentRequest, DocumentResponse, DocumentMetadata
from app.services.langchain_service import langchain_service
from datetime import datetime
import hashlib

router = APIRouter()

@router.post("/generate", response_model=DocumentResponse)
async def generate_document(request: DocumentRequest):
    try:
        # Generate document content using LangChain
        content = await langchain_service.generate_document(request)
        
        # Generate document ID
        doc_id = hashlib.md5(f"{request.topic}{datetime.now().isoformat()}".encode()).hexdigest()[:12]
        
        # Extract sections from content
        sections = []
        for line in content.split('\n'):
            if line.startswith('##') and not line.startswith('###'):
                sections.append(line.replace('##', '').strip())
        
        # Create metadata
        metadata = DocumentMetadata(
            wordCount=len(content.split()),
            sections=sections,
            documentType=request.format or "document",
            industry=request.industry,
            standard=request.standard,
            complexity=request.complexity,
            targetAudience=request.targetAudience,
            generatedAt=datetime.now().isoformat(),
            lastModified=datetime.now().isoformat()
        )
        
        # Create response
        response = DocumentResponse(
            title=request.topic,
            content=content,
            documentId=f"DOC-{doc_id}",
            version="1.0",
            date=datetime.now().strftime("%Y-%m-%d"),
            metadata=metadata
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating document: {str(e)}")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "documents"}
