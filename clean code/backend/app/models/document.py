from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class DocumentRequest(BaseModel):
    type: str
    topic: str
    requirements: Optional[List[str]] = []
    format: Optional[str] = "policy"
    industry: Optional[str] = None
    standard: Optional[str] = None
    companyName: Optional[str] = None
    department: Optional[str] = None
    targetAudience: Optional[str] = None
    complexity: Optional[str] = "intermediate"
    customFields: Optional[Dict[str, Any]] = {}
    language: Optional[str] = "English"

class DocumentMetadata(BaseModel):
    wordCount: int
    sections: List[str]
    documentType: str
    industry: Optional[str] = None
    standard: Optional[str] = None
    complexity: Optional[str] = None
    targetAudience: Optional[str] = None
    generatedAt: str
    lastModified: str

class DocumentResponse(BaseModel):
    title: str
    content: str
    documentId: str
    version: str
    date: str
    metadata: DocumentMetadata
