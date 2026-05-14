"""
VRM (Verification Review Manager) Models
"""

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class QuestionnaireReview(BaseModel):
    """Model for questionnaire review"""
    questionnaire_id: str
    action: str  # "approve" or "reject"
    comments: Optional[str] = None

class QuestionnaireStatus(BaseModel):
    """Questionnaire with status info"""
    id: str
    user_id: str
    user_email: str
    title: str
    questions: List[dict]
    created_at: datetime
    status: str  # pending, approved, rejected
    submitted_for_review_at: Optional[datetime] = None
    reviewed_by: Optional[str] = None
    reviewed_by_email: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    review_comments: Optional[str] = None
    revision_count: int = 0

class VRMStats(BaseModel):
    """VRM Dashboard Statistics"""
    pending_count: int
    approved_count: int
    rejected_count: int
    total_count: int
    pending_questionnaires: List[QuestionnaireStatus]
