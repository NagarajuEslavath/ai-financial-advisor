"""Compliance router."""
from fastapi import APIRouter
from pydantic import BaseModel
from backend.services.mock_data import get_compliance_alerts, run_pretrade_check, COMPLIANCE_RULES

router = APIRouter()

class PreTradeRequest(BaseModel):
    advisor_id: str
    client_id: str
    account_id: str
    ticker: str
    action: str
    quantity: float
    estimated_price: float
    risk_profile: str = "moderate"

@router.post("/pretrade")
async def pretrade_check(body: PreTradeRequest):
    return run_pretrade_check(body.ticker, body.action, body.quantity, body.risk_profile)

@router.get("/alerts")
async def compliance_alerts(advisor_id: str = "adv-001"):
    return {"alerts": get_compliance_alerts(advisor_id), "total": 6}

@router.get("/rules")
async def list_rules():
    rules = [{"rule_code": r[0], "description": r[1], "rule_type": r[2], "severity": r[4], "regulation_ref": r[5], "threshold": r[6]} for r in COMPLIANCE_RULES]
    return {"rules": rules, "total": len(rules)}

@router.get("/audit-log")
async def audit_log(advisor_id: str = "adv-001", limit: int = 50):
    from datetime import datetime, timedelta
    import random, uuid
    actions = ["VIEW_CLIENT","RUN_PRETRADE_CHECK","EXPORT_REPORT","CHAT_QUERY","VIEW_PORTFOLIO","LOGIN","COMPLIANCE_SCAN"]
    log = []
    for i in range(limit):
        log.append({"id": str(uuid.uuid4()), "advisor_id": advisor_id, "action_type": random.choice(actions), "entity_type": random.choice(["client","portfolio","trade","session"]), "details": {"status": "success"}, "created_at": (datetime.now() - timedelta(hours=i*0.5)).isoformat()})
    return {"logs": log, "total": limit}
