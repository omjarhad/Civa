from pydantic import BaseModel
from typing import Optional, List

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    conversationHistory: Optional[List[ChatMessage]] = []
    context: Optional[str] = None
    language: Optional[str] = 'en'  # User's preferred language

class ChatResponse(BaseModel):
    response: str
    conversationId: Optional[str] = None
