"""Portfolio Simulation Router — Monte Carlo scenario projections."""
from __future__ import annotations
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from backend.services.mock_data import run_scenario_simulation

router = APIRouter()


class SimulationRequest(BaseModel):
    client_id: str
    advisor_id: str = "adv-001"
    initial_value: float = Field(..., gt=0, description="Starting portfolio value in USD")
    years: int = Field(10, ge=1, le=50, description="Projection horizon in years")
    risk_profile: str = Field("moderate", description="conservative|moderate|aggressive|very_aggressive")
    monthly_contribution: float = Field(0.0, ge=0, description="Monthly recurring contribution in USD")


@router.post("/simulate")
async def simulate_portfolio(body: SimulationRequest):
    """
    Runs a Monte Carlo simulation (1000 paths) for the given portfolio.
    Returns P10/P25/P50/P75/P90 percentile bands across Bull, Base, and Bear scenarios.
    """
    valid_profiles = {"conservative", "moderate", "aggressive", "very_aggressive"}
    if body.risk_profile not in valid_profiles:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid risk_profile. Must be one of: {valid_profiles}"
        )

    scenarios = run_scenario_simulation(
        client_id=body.client_id,
        initial_value=body.initial_value,
        years=body.years,
        risk_profile=body.risk_profile,
        monthly_contribution=body.monthly_contribution,
    )

    return {
        "client_id": body.client_id,
        "initial_value": body.initial_value,
        "years": body.years,
        "monthly_contribution": body.monthly_contribution,
        "risk_profile": body.risk_profile,
        "scenarios": scenarios,
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "methodology": "Monte Carlo (1000 paths, log-normal annual returns)",
    }


@router.get("/presets/{risk_profile}")
async def get_simulation_presets(risk_profile: str):
    """Returns recommended simulation parameters based on risk profile."""
    presets = {
        "conservative":    {"initial_value": 500000,  "years": 20, "monthly_contribution": 1000},
        "moderate":        {"initial_value": 1000000, "years": 15, "monthly_contribution": 2000},
        "aggressive":      {"initial_value": 2000000, "years": 20, "monthly_contribution": 5000},
        "very_aggressive": {"initial_value": 5000000, "years": 20, "monthly_contribution": 10000},
    }
    if risk_profile not in presets:
        raise HTTPException(status_code=404, detail="Risk profile not found")
    return {"risk_profile": risk_profile, "preset": presets[risk_profile]}
