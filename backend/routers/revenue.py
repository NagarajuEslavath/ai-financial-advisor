"""Revenue Enablement Router — Cross-sell / Upsell NBA engine."""
from __future__ import annotations
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.services.mock_data import generate_revenue_opportunities

router = APIRouter()


class RecommendationRequest(BaseModel):
    advisor_id: str = "adv-001"
    limit: int = 10
    urgency_filter: Optional[str] = None   # "immediate" | "this_month" | "this_quarter"
    segment_filter: Optional[str] = None


@router.post("/recommendations")
async def get_revenue_recommendations(body: RecommendationRequest):
    """
    Returns ranked Next-Best-Action revenue opportunities for all of an
    advisor's clients, filtered by urgency and client segment.
    """
    opportunities = generate_revenue_opportunities(body.advisor_id)

    if body.urgency_filter:
        opportunities = [o for o in opportunities if o["urgency"] == body.urgency_filter]
    if body.segment_filter:
        opportunities = [o for o in opportunities if o["segment"] == body.segment_filter]

    opportunities = opportunities[:body.limit]

    total_revenue = sum(o["estimated_revenue"] for o in opportunities)
    total_aum = sum(o["estimated_aum_increase"] for o in opportunities)

    return {
        "advisor_id": body.advisor_id,
        "total_opportunities": len(opportunities),
        "total_estimated_revenue": round(total_revenue, 0),
        "total_estimated_aum": round(total_aum, 0),
        "opportunities": opportunities,
    }


@router.get("/nba/{client_id}")
async def get_client_nba(client_id: str, advisor_id: str = "adv-001"):
    """
    Deep per-client NBA — returns all eligible product recommendations
    for a single client, ranked by priority.
    """
    all_opps = generate_revenue_opportunities(advisor_id)
    client_opps = [o for o in all_opps if o["client_id"] == client_id]

    if not client_opps:
        # Return a generic opportunity if client not in advisor's book
        return {
            "client_id": client_id,
            "opportunities": [],
            "message": "No opportunities found for this client.",
        }

    return {
        "client_id": client_id,
        "client_name": client_opps[0]["client_name"],
        "total_estimated_revenue": sum(o["estimated_revenue"] for o in client_opps),
        "opportunities": client_opps,
    }


@router.patch("/recommendations/{client_id}/status")
async def update_opportunity_status(client_id: str, status: str):
    """Update the status of an opportunity (pending → in_progress → dismissed)."""
    valid_statuses = {"pending", "in_progress", "dismissed", "completed"}
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    return {"client_id": client_id, "status": status, "updated": True}
