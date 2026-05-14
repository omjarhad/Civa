"""
VRM (Verification Review Manager) Router
Handles questionnaire approval workflow
"""

from fastapi import APIRouter, HTTPException, Depends
from app.models.vrm import QuestionnaireReview, VRMStats, QuestionnaireStatus
from app.middleware.vrm_auth import require_vrm
from app.database.mongodb import get_database, USERS_COLLECTION
from datetime import datetime
from pydantic import BaseModel, EmailStr
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

QUESTIONNAIRES_COLLECTION = "questionnaires"

class VRMLoginRequest(BaseModel):
    email: EmailStr
    password: str

class VRMLoginResponse(BaseModel):
    token: str
    email: str
    role: str

@router.post("/login", response_model=VRMLoginResponse)
async def vrm_login(request: VRMLoginRequest):
    """VRM login endpoint"""
    try:
        from app.services.mongodb_users import mongodb_user_service
        
        # Authenticate user
        user = mongodb_user_service.authenticate(request.email, request.password)
        
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Check if user is VRM
        if user.get('role') != 'vrm':
            raise HTTPException(status_code=403, detail="VRM access only")
        
        # Generate token
        token = mongodb_user_service.generate_token(user)
        
        logger.info(f"VRM login successful: {request.email}")
        
        return VRMLoginResponse(
            token=token,
            email=user['email'],
            role=user['role']
        )
        
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"VRM login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Login failed")

@router.get("/stats", response_model=VRMStats)
async def get_vrm_stats(current_user: dict = Depends(require_vrm)):
    """Get VRM dashboard statistics"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        # Get counts by status
        pending_count = questionnaires.count_documents({"status": "pending"})
        approved_count = questionnaires.count_documents({"status": "approved"})
        rejected_count = questionnaires.count_documents({"status": "rejected"})
        total_count = questionnaires.count_documents({})
        
        # Get pending questionnaires
        pending_list = list(questionnaires.find({"status": "pending"}).sort("created_at", -1))
        
        pending_questionnaires = []
        for q in pending_list:
            q.pop('_id', None)
            pending_questionnaires.append(QuestionnaireStatus(**q))
        
        return VRMStats(
            pending_count=pending_count,
            approved_count=approved_count,
            rejected_count=rejected_count,
            total_count=total_count,
            pending_questionnaires=pending_questionnaires
        )
        
    except Exception as e:
        logger.error(f"Error getting VRM stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/questionnaires/pending")
async def get_pending_questionnaires(current_user: dict = Depends(require_vrm)):
    """Get all pending questionnaires"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        pending = list(questionnaires.find({"status": "pending"}).sort("created_at", -1))
        
        for q in pending:
            q.pop('_id', None)
        
        return {"questionnaires": pending}
        
    except Exception as e:
        logger.error(f"Error getting pending questionnaires: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/questionnaires/{questionnaire_id}/approve")
async def approve_questionnaire(
    questionnaire_id: str,
    review: QuestionnaireReview,
    current_user: dict = Depends(require_vrm)
):
    """Approve a questionnaire"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        result = questionnaires.update_one(
            {"id": questionnaire_id},
            {
                "$set": {
                    "status": "approved",
                    "reviewed_by": current_user.get('user_id'),
                    "reviewed_by_email": current_user.get('email'),
                    "reviewed_at": datetime.utcnow(),
                    "review_comments": review.comments or "Approved"
                }
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Questionnaire not found")
        
        logger.info(f"Questionnaire {questionnaire_id} approved by {current_user.get('email')}")
        
        return {"message": "Questionnaire approved successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error approving questionnaire: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/questionnaires/{questionnaire_id}/reject")
async def reject_questionnaire(
    questionnaire_id: str,
    review: QuestionnaireReview,
    current_user: dict = Depends(require_vrm)
):
    """Reject a questionnaire"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        if not review.comments:
            raise HTTPException(status_code=400, detail="Rejection reason required")
        
        result = questionnaires.update_one(
            {"id": questionnaire_id},
            {
                "$set": {
                    "status": "rejected",
                    "reviewed_by": current_user.get('user_id'),
                    "reviewed_by_email": current_user.get('email'),
                    "reviewed_at": datetime.utcnow(),
                    "review_comments": review.comments
                }
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Questionnaire not found")
        
        logger.info(f"Questionnaire {questionnaire_id} rejected by {current_user.get('email')}")
        
        return {"message": "Questionnaire rejected"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error rejecting questionnaire: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/questionnaires/{questionnaire_id}")
async def get_questionnaire_details(
    questionnaire_id: str,
    current_user: dict = Depends(require_vrm)
):
    """Get questionnaire details for review"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        questionnaire = questionnaires.find_one({"id": questionnaire_id})
        
        if not questionnaire:
            raise HTTPException(status_code=404, detail="Questionnaire not found")
        
        questionnaire.pop('_id', None)
        
        return questionnaire
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting questionnaire details: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
