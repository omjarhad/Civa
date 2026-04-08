from pydantic import BaseModel
from typing import List, Dict, Optional, Any

class DocumentUploadResponse(BaseModel):
    message: str
    document_id: str
    filename: str
    chunks_created: Optional[int] = 0
    success: Optional[bool] = True

class DocumentEmbedRequest(BaseModel):
    document_id: str
    content: str
    name: str
    category: Optional[str] = "General"
    user_id: str

class DocumentChatRequest(BaseModel):
    question: str
    user_id: Optional[str] = None
    document_ids: Optional[List[str]] = None
    conversation_history: Optional[List[Dict]] = None

class DocumentChatResponse(BaseModel):
    answer: str
    sources: List[Dict[str, Any]]

class DocumentSearchRequest(BaseModel):
    query: str
    user_id: Optional[str] = None
    top_k: Optional[int] = 5
    filter_metadata: Optional[Dict] = None

class DocumentSearchResponse(BaseModel):
    results: List[Dict]
    total: int

class DocumentSummaryRequest(BaseModel):
    document_id: str
