"""Alerts router — WebSocket live feed."""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import asyncio, json, random
from datetime import datetime

router = APIRouter()

ALERT_TEMPLATES = [
    {"type": "compliance", "severity": "critical", "title": "PDL Pattern Detected", "message": "David Kim account triggered 4th day-trade in 5 days — PDL restrictions apply"},
    {"type": "market",     "severity": "high",     "title": "NVDA +5% Pre-Market",   "message": "NVDA surging on earnings beat — review concentration in 3 client accounts"},
    {"type": "life_event", "severity": "medium",   "title": "Life Event Detected",    "message": "Catherine Walsh — Retirement signals detected. Schedule income planning review"},
    {"type": "trade",      "severity": "low",      "title": "Trade Executed",          "message": "SPY 200 shares BUY executed for Robert Harrington @ $508.20"},
    {"type": "compliance", "severity": "high",     "title": "Concentration Breach",    "message": "Eleanor Vance — Single stock exceeds 10% threshold (CR-002)"},
    {"type": "market",     "severity": "medium",   "title": "Fed Rate Decision",       "message": "FOMC holds rates — bond positioning review recommended for conservative clients"},
    {"type": "life_event", "severity": "medium",   "title": "New Child Detected",      "message": "Sophia Rodriguez — 529 college savings plan opportunity identified"},
    {"type": "trade",      "severity": "low",      "title": "Dividend Received",       "message": "AAPL dividend $4,200 credited to George Caldwell trust account"},
]

@router.websocket("/stream")
async def alert_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        # Send initial burst of alerts
        for alert in random.sample(ALERT_TEMPLATES, k=4):
            await websocket.send_json({**alert, "id": f"alert-{random.randint(1000,9999)}", "timestamp": datetime.utcnow().isoformat() + "Z"})
            await asyncio.sleep(0.5)
        # Continuous stream
        while True:
            await asyncio.sleep(random.uniform(8, 20))
            alert = random.choice(ALERT_TEMPLATES).copy()
            alert["id"] = f"alert-{random.randint(1000,9999)}"
            alert["timestamp"] = datetime.utcnow().isoformat() + "Z"
            await websocket.send_json(alert)
    except WebSocketDisconnect:
        pass

@router.get("/recent")
async def recent_alerts(advisor_id: str = "adv-001", limit: int = 10):
    alerts = []
    for i, tmpl in enumerate(ALERT_TEMPLATES[:limit]):
        from datetime import timedelta
        alerts.append({**tmpl, "id": f"alert-{i+1:03d}", "advisor_id": advisor_id, "timestamp": (datetime.utcnow() - timedelta(minutes=i*18)).isoformat() + "Z", "read": i > 2})
    return {"alerts": alerts, "unread_count": 3}
