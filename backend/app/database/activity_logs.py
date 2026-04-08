"""
Activity logging system
"""

import json
import os
from typing import List, Dict, Optional
from datetime import datetime
import uuid

LOGS_FILE = "activity_logs.json"

def load_logs() -> Dict:
    """Load activity logs from JSON file"""
    if not os.path.exists(LOGS_FILE):
        return {"logs": []}
    
    try:
        with open(LOGS_FILE, 'r') as f:
            return json.load(f)
    except:
        return {"logs": []}

def save_logs(data: Dict):
    """Save activity logs to JSON file"""
    with open(LOGS_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def log_activity(
    user_id: str,
    user_email: str,
    action: str,
    resource: str,
    details: Optional[Dict] = None,
    ip_address: Optional[str] = None
):
    """Log an activity"""
    data = load_logs()
    logs = data.get("logs", [])
    
    log_entry = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "user_email": user_email,
        "action": action,
        "resource": resource,
        "timestamp": datetime.utcnow().isoformat(),
        "ip_address": ip_address,
        "details": details or {}
    }
    
    logs.insert(0, log_entry)  # Add to beginning
    
    # Keep only last 1000 logs
    if len(logs) > 1000:
        logs = logs[:1000]
    
    data["logs"] = logs
    save_logs(data)

def get_logs(
    limit: int = 50,
    offset: int = 0,
    user_id: Optional[str] = None,
    action: Optional[str] = None
) -> List[Dict]:
    """Get activity logs with filtering"""
    data = load_logs()
    logs = data.get("logs", [])
    
    # Apply filters
    if user_id:
        logs = [log for log in logs if log.get('user_id') == user_id]
    if action:
        logs = [log for log in logs if log.get('action') == action]
    
    # Apply pagination
    return logs[offset:offset + limit]

def get_logs_count(
    user_id: Optional[str] = None,
    action: Optional[str] = None
) -> int:
    """Get total count of logs"""
    data = load_logs()
    logs = data.get("logs", [])
    
    if user_id:
        logs = [log for log in logs if log.get('user_id') == user_id]
    if action:
        logs = [log for log in logs if log.get('action') == action]
    
    return len(logs)
