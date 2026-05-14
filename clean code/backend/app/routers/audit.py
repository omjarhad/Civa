from fastapi import APIRouter, HTTPException, Depends
from app.models.audit import AuditChecklistRequest, AuditChecklistResponse, AuditItem
from app.services.langchain_service import langchain_service
from app.middleware.auth import get_current_user
from app.database.mongodb import get_database
from datetime import datetime
import json
import uuid

router = APIRouter()

QUESTIONNAIRES_COLLECTION = "questionnaires"

@router.post("/generate", response_model=AuditChecklistResponse)
async def generate_audit_checklist(
    request: AuditChecklistRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        # Generate checklist using LangChain
        checklist_json = await langchain_service.generate_audit_checklist(
            standard=request.standard,
            industry=request.industry,
            scope=request.scope
        )
        
        # Parse JSON response
        try:
            checklist_data = json.loads(checklist_json)
            
            # Handle different JSON structures
            if "items" in checklist_data:
                items_data = checklist_data["items"]
            elif isinstance(checklist_data, list):
                items_data = checklist_data
            else:
                items_data = [checklist_data]
            
            # Convert to AuditItem objects
            items = [
                AuditItem(
                    id=item.get("id", str(uuid.uuid4())),
                    clause=item["clause"],
                    requirement=item["requirement"],
                    evidence=item["evidence"],
                    status="pending"
                )
                for item in items_data
            ]
            
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"Invalid JSON response from AI: {str(e)}")
        
        # Save questionnaire to database with pending status for VRM approval
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        questionnaire_id = str(uuid.uuid4())
        questionnaire = {
            "id": questionnaire_id,
            "user_id": current_user.get('user_id'),
            "user_email": current_user.get('email'),
            "title": f"{request.standard} Audit Checklist",
            "standard": request.standard,
            "industry": request.industry,
            "scope": request.scope,
            "questions": [item.dict() for item in items],
            "status": "pending",  # pending, approved, rejected
            "created_at": datetime.utcnow(),
            "reviewed_at": None,
            "reviewed_by": None,
            "reviewed_by_email": None,
            "review_comments": None
        }
        
        questionnaires.insert_one(questionnaire)
        
        return AuditChecklistResponse(
            title=f"{request.standard} Audit Checklist",
            standard=request.standard,
            items=items,
            totalItems=len(items),
            questionnaire_id=questionnaire_id,
            status="pending"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating audit checklist: {str(e)}")

@router.get("/health")
async def health():
    return {"status": "healthy", "service": "audit"}

@router.get("/my-questionnaires")
async def get_my_questionnaires(current_user: dict = Depends(get_current_user)):
    """Get all questionnaires for the current user (only approved ones)"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        # Get only approved questionnaires for this user
        user_questionnaires = list(questionnaires.find({
            "user_id": current_user.get('user_id'),
            "status": "approved"
        }).sort("created_at", -1))
        
        for q in user_questionnaires:
            q.pop('_id', None)
        
        return {"questionnaires": user_questionnaires}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching questionnaires: {str(e)}")

@router.get("/my-questionnaires-all")
async def get_my_questionnaires_all(current_user: dict = Depends(get_current_user)):
    """Get all questionnaires for the current user (all statuses)"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        # Get all questionnaires for this user
        user_questionnaires = list(questionnaires.find({
            "user_id": current_user.get('user_id')
        }).sort("created_at", -1))
        
        for q in user_questionnaires:
            q.pop('_id', None)
        
        return {"questionnaires": user_questionnaires}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching questionnaires: {str(e)}")

@router.get("/questionnaire/{questionnaire_id}")
async def get_questionnaire(
    questionnaire_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific questionnaire (only if approved and belongs to user)"""
    try:
        db = get_database()
        questionnaires = db[QUESTIONNAIRES_COLLECTION]
        
        questionnaire = questionnaires.find_one({
            "id": questionnaire_id,
            "user_id": current_user.get('user_id'),
            "status": "approved"
        })
        
        if not questionnaire:
            raise HTTPException(status_code=404, detail="Questionnaire not found or not approved")
        
        questionnaire.pop('_id', None)
        
        return questionnaire
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching questionnaire: {str(e)}")
