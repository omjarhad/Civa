from pydantic import BaseModel
from typing import List, Optional

class AuditItem(BaseModel):
    id: str
    clause: str
    requirement: str
    evidence: str
    status: Optional[str] = "pending"

class AuditChecklistRequest(BaseModel):
    standard: str
    industry: Optional[str] = None
    scope: Optional[str] = None

class AuditChecklistResponse(BaseModel):
    title: str
    standard: str
    items: List[AuditItem]
    totalItems: int
    questionnaire_id: Optional[str] = None
    status: Optional[str] = "pending"
