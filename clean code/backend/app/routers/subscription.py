"""
Subscription API endpoints
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List
from app.services.subscription_service import subscription_service, AGENT_PRICING, BUNDLE_DISCOUNTS
from app.middleware.auth import get_current_user
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

class CalculatePriceRequest(BaseModel):
    agent_ids: List[str]

class CreateSubscriptionRequest(BaseModel):
    agent_ids: List[str]
    payment_method: str = "card"

@router.get("/pricing")
async def get_pricing():
    """Get agent pricing and discounts"""
    return {
        "agents": AGENT_PRICING,
        "bundle_discounts": BUNDLE_DISCOUNTS,
        "currency": "USD",
        "billing_cycle": "monthly"
    }

@router.post("/calculate-price")
async def calculate_price(request: CalculatePriceRequest):
    """Calculate price for selected agents"""
    try:
        pricing = subscription_service.calculate_price(request.agent_ids)
        return pricing
    except Exception as e:
        logger.error(f"Error calculating price: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status")
async def get_subscription_status(current_user: dict = Depends(get_current_user)):
    """Get current user's subscription status"""
    try:
        user_id = current_user.get('user_id')
        
        # Check trial status
        trial_status = subscription_service.check_trial_status(user_id)
        
        # Get subscription info
        subscription_info = subscription_service.get_subscription_info(user_id)
        
        return {
            **trial_status,
            **subscription_info
        }
    except Exception as e:
        logger.error(f"Error getting subscription status: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/subscribe")
async def create_subscription(
    request: CreateSubscriptionRequest,
    current_user: dict = Depends(get_current_user)
):
    """Create a new subscription"""
    try:
        user_id = current_user.get('user_id')
        
        # Validate agent IDs
        valid_agents = list(AGENT_PRICING.keys())
        for agent_id in request.agent_ids:
            if agent_id not in valid_agents:
                raise HTTPException(status_code=400, detail=f"Invalid agent ID: {agent_id}")
        
        # Create subscription
        result = subscription_service.create_subscription(
            user_id,
            request.agent_ids,
            request.payment_method
        )
        
        if result.get('success'):
            return result
        else:
            raise HTTPException(status_code=400, detail=result.get('error', 'Failed to create subscription'))
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating subscription: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/cancel")
async def cancel_subscription(current_user: dict = Depends(get_current_user)):
    """Cancel current subscription"""
    try:
        user_id = current_user.get('user_id')
        
        result = subscription_service.cancel_subscription(user_id)
        
        if result.get('success'):
            return {"message": "Subscription cancelled successfully"}
        else:
            raise HTTPException(status_code=400, detail=result.get('error', 'Failed to cancel subscription'))
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error cancelling subscription: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/info")
async def get_subscription_info(current_user: dict = Depends(get_current_user)):
    """Get detailed subscription information"""
    try:
        user_id = current_user.get('user_id')
        info = subscription_service.get_subscription_info(user_id)
        return info
    except Exception as e:
        logger.error(f"Error getting subscription info: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
