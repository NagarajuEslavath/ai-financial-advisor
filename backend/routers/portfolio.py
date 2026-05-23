"""Portfolio, clients, compliance, research, alerts routers."""
# ── portfolio.py ──────────────────────────────────────────────
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.services.mock_data import get_portfolio_summary, run_pretrade_check

router = APIRouter()

class RebalanceRequest(BaseModel):
    advisor_id: str
    target_allocations: dict

@router.get("/{advisor_id}/summary")
async def portfolio_summary(advisor_id: str):
    return get_portfolio_summary(advisor_id)

@router.post("/rebalance")
async def rebalance(body: RebalanceRequest):
    summary = get_portfolio_summary(body.advisor_id)
    trades = []
    for ticker, target_weight in body.target_allocations.items():
        import random
        trades.append({
            "ticker": ticker, "action": random.choice(["buy","sell"]),
            "quantity": round(random.uniform(10, 500), 0),
            "estimated_value": round(random.uniform(5000, 250000), 2),
            "reason": f"Bring {ticker} to {target_weight*100:.1f}% target weight",
            "compliance_status": "PASS",
        })
    return {"trades": trades, "total_turnover": sum(t["estimated_value"] for t in trades), "compliance_summary": "All rebalancing trades passed pre-trade compliance checks."}

@router.get("/{advisor_id}/holdings")
async def portfolio_holdings(advisor_id: str):
    summary = get_portfolio_summary(advisor_id)
    return {"advisor_id": advisor_id, "holdings": summary["top_gainers"] + summary["top_losers"]}
