"""
Subscription Service - Handles subscription plans and pricing
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional
from app.database.mongodb import get_database, USERS_COLLECTION
import logging

logger = logging.getLogger(__name__)

# Agent pricing (per month in USD)
AGENT_PRICING = {
    "iso_standards": 29.99,
    "document_first": 39.99,
    "audit_buddy": 34.99,
    "training": 24.99,
    "vault": 44.99
}

# Discount for multiple agents
BUNDLE_DISCOUNTS = {
    3: 0.10,  # 10% off for 3 agents
    4: 0.15,  # 15% off for 4 agents
    5: 0.20,  # 20% off for all 5 agents
}

class SubscriptionService:
    def __init__(self):
        self.db = get_database()
        self.users = self.db[USERS_COLLECTION]
    
    def calculate_price(self, agent_ids: List[str]) -> Dict:
        """Calculate subscription price based on selected agents"""
        if not agent_ids:
            return {
                "subtotal": 0,
                "discount": 0,
                "total": 0,
                "agents": []
            }
        
        # Calculate subtotal
        agent_prices = []
        subtotal = 0
        
        for agent_id in agent_ids:
            if agent_id in AGENT_PRICING:
                price = AGENT_PRICING[agent_id]
                subtotal += price
                agent_prices.append({
                    "agent_id": agent_id,
                    "price": price
                })
        
        # Apply bundle discount
        discount_percent = BUNDLE_DISCOUNTS.get(len(agent_ids), 0)
        discount_amount = subtotal * discount_percent
        total = subtotal - discount_amount
        
        return {
            "subtotal": round(subtotal, 2),
            "discount": round(discount_amount, 2),
            "discount_percent": int(discount_percent * 100),
            "total": round(total, 2),
            "agents": agent_prices,
            "billing_cycle": "monthly"
        }
    
    def check_trial_status(self, user_id: str) -> Dict:
        """Check if user's trial is still valid"""
        user = self.users.find_one({"id": user_id})
        
        if not user:
            return {"valid": False, "reason": "User not found"}
        
        subscription_status = user.get('subscription_status', 'trial')
        trial_ends_at = user.get('trial_ends_at')
        
        if subscription_status == 'active':
            return {
                "valid": True,
                "status": "active",
                "is_trial": False
            }
        
        if subscription_status == 'trial' and trial_ends_at:
            now = datetime.utcnow()
            if now < trial_ends_at:
                days_left = (trial_ends_at - now).days
                return {
                    "valid": True,
                    "status": "trial",
                    "is_trial": True,
                    "days_left": days_left,
                    "trial_ends_at": trial_ends_at
                }
            else:
                # Trial expired
                self.users.update_one(
                    {"id": user_id},
                    {"$set": {"subscription_status": "expired"}}
                )
                return {
                    "valid": False,
                    "status": "expired",
                    "reason": "Trial period has ended"
                }
        
        return {
            "valid": False,
            "status": subscription_status,
            "reason": "No active subscription"
        }
    
    def create_subscription(self, user_id: str, agent_ids: List[str], payment_method: str = "card") -> Dict:
        """Create a new subscription for user"""
        try:
            # Calculate pricing
            pricing = self.calculate_price(agent_ids)
            
            now = datetime.utcnow()
            subscription_ends_at = now + timedelta(days=30)  # Monthly subscription
            
            # Update user subscription
            result = self.users.update_one(
                {"id": user_id},
                {
                    "$set": {
                        "subscription_status": "active",
                        "subscription_plan": agent_ids,
                        "allowed_agents": agent_ids,  # Only selected agents
                        "subscription_started_at": now,
                        "subscription_ends_at": subscription_ends_at,
                        "last_payment_date": now,
                        "payment_method": payment_method,
                        "subscription_price": pricing['total'],
                        "force_logout_after": now  # Force re-login to update permissions
                    },
                    "$unset": {
                        "trial_ends_at": ""  # Remove trial_ends_at when subscription is active
                    }
                }
            )
            
            if result.modified_count > 0:
                logger.info(f"Subscription created for user {user_id}: {agent_ids}")
                return {
                    "success": True,
                    "subscription": {
                        "status": "active",
                        "agents": agent_ids,
                        "pricing": pricing,
                        "started_at": now,
                        "ends_at": subscription_ends_at
                    }
                }
            else:
                return {"success": False, "error": "Failed to update user"}
                
        except Exception as e:
            logger.error(f"Error creating subscription: {str(e)}")
            return {"success": False, "error": str(e)}
    
    def cancel_subscription(self, user_id: str) -> Dict:
        """Cancel user's subscription"""
        try:
            result = self.users.update_one(
                {"id": user_id},
                {
                    "$set": {
                        "subscription_status": "cancelled",
                        "allowed_agents": []  # Remove all agent access
                    }
                }
            )
            
            if result.modified_count > 0:
                logger.info(f"Subscription cancelled for user {user_id}")
                return {"success": True}
            else:
                return {"success": False, "error": "Failed to cancel subscription"}
                
        except Exception as e:
            logger.error(f"Error cancelling subscription: {str(e)}")
            return {"success": False, "error": str(e)}
    
    def get_subscription_info(self, user_id: str) -> Dict:
        """Get user's subscription information"""
        user = self.users.find_one({"id": user_id})
        
        if not user:
            return {"error": "User not found"}
        
        return {
            "status": user.get('subscription_status', 'trial'),
            "plan": user.get('subscription_plan', []),
            "allowed_agents": user.get('allowed_agents', []),
            "trial_ends_at": user.get('trial_ends_at'),
            "subscription_started_at": user.get('subscription_started_at'),
            "subscription_ends_at": user.get('subscription_ends_at'),
            "last_payment_date": user.get('last_payment_date'),
            "subscription_price": user.get('subscription_price', 0)
        }

# Global instance
subscription_service = SubscriptionService()
