"""
Pydantic models for all API request/response schemas.
"""
from __future__ import annotations
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Any
from datetime import datetime, date
from uuid import UUID
from enum import Enum


# ── Enums ────────────────────────────────────────────────────
class RoleEnum(str, Enum):
    advisor = "advisor"
    compliance_officer = "compliance_officer"
    ops = "ops"
    admin = "admin"

class RiskProfile(str, Enum):
    conservative = "conservative"
    moderate = "moderate"
    aggressive = "aggressive"
    very_aggressive = "very_aggressive"

class Segment(str, Enum):
    mass_market = "mass_market"
    mass_affluent = "mass_affluent"
    hni = "hni"
    ultra_hni = "ultra_hni"
    institutional = "institutional"

class AssetClass(str, Enum):
    equity = "equity"
    fixed_income = "fixed_income"
    etf = "etf"
    mutual_fund = "mutual_fund"
    alternative = "alternative"
    cash = "cash"
    options = "options"

class IntentType(str, Enum):
    portfolio_query = "PORTFOLIO_QUERY"
    client_intel = "CLIENT_INTEL"
    compliance_check = "COMPLIANCE_CHECK"
    research_search = "RESEARCH_SEARCH"
    market_query = "MARKET_QUERY"
    general = "GENERAL"

class ComplianceVerdict(str, Enum):
    pass_ = "PASS"
    fail = "FAIL"
    warn = "WARN"


# ── Auth ─────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    advisor_id: str
    role: str
    name: str


# ── Chat ─────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    session_id: Optional[str] = None
    advisor_id: str
    context_type: str = "general"

class SourceCitation(BaseModel):
    title: str
    document_type: str
    relevance_score: float
    excerpt: str

class ChatMetadata(BaseModel):
    intent: IntentType
    tools_used: List[str] = []
    sources: List[SourceCitation] = []
    tokens_in: int = 0
    tokens_out: int = 0
    latency_ms: int = 0
    model: str = "claude-sonnet-4-20250514"
    session_id: str


# ── Portfolio ─────────────────────────────────────────────────
class HoldingSummary(BaseModel):
    ticker: str
    asset_class: str
    sector: Optional[str]
    quantity: float
    avg_cost: float
    current_price: float
    market_value: float
    unrealized_pnl: float
    pnl_pct: float

class SectorAllocation(BaseModel):
    sector: str
    value: float
    weight: float

class PortfolioSummary(BaseModel):
    advisor_id: str
    advisor_name: str
    total_aum: float
    daily_pnl: float
    daily_pnl_pct: float
    ytd_return: float
    risk_score: float
    top_gainers: List[HoldingSummary]
    top_losers: List[HoldingSummary]
    sector_allocation: List[SectorAllocation]
    asset_allocation: List[dict]
    concentration_alerts: List[str]
    client_count: int

class RebalanceTrade(BaseModel):
    ticker: str
    action: str  # buy / sell
    quantity: float
    estimated_value: float
    reason: str
    compliance_status: str

class RebalanceRequest(BaseModel):
    advisor_id: str
    target_allocations: dict[str, float]  # ticker -> weight

class RebalanceResponse(BaseModel):
    trades: List[RebalanceTrade]
    total_turnover: float
    compliance_summary: str


# ── Clients ──────────────────────────────────────────────────
class LifeEvent(BaseModel):
    event_type: str
    description: str
    detected_at: str
    confidence_score: float

class NBARecommendation(BaseModel):
    action_type: str
    product: Optional[str]
    rationale: str
    priority: int
    status: str

class ClientSummary(BaseModel):
    id: str
    name: str
    email: str
    segment: str
    risk_profile: str
    aum: float
    life_stage: Optional[str]
    last_contact: Optional[str]
    risk_score: float
    top_nba: Optional[NBARecommendation]

class Client360(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str]
    segment: str
    risk_profile: str
    aum: float
    life_stage: Optional[str]
    last_contact: Optional[str]
    onboarded_at: str
    accounts: List[dict]
    top_holdings: List[HoldingSummary]
    recent_transactions: List[dict]
    life_events: List[LifeEvent]
    nba_recommendations: List[NBARecommendation]
    risk_score: float
    concentration_risk: List[str]
    advisor_notes: str


# ── Compliance ───────────────────────────────────────────────
class PreTradeRequest(BaseModel):
    advisor_id: str
    client_id: str
    account_id: str
    ticker: str
    action: str  # buy / sell
    quantity: float
    estimated_price: float

class RuleResult(BaseModel):
    rule_code: str
    rule_type: str
    verdict: str
    reason: str
    regulation_ref: Optional[str]
    severity: str

class PreTradeResponse(BaseModel):
    verdict: ComplianceVerdict
    rules_checked: int
    rule_results: List[RuleResult]
    summary: str
    can_proceed: bool

class ComplianceAlert(BaseModel):
    id: str
    severity: str
    rule_code: str
    description: str
    advisor_name: str
    client_name: Optional[str]
    detected_at: str
    status: str
    required_action: str


# ── Research ─────────────────────────────────────────────────
class ResearchSearchRequest(BaseModel):
    query: str = Field(..., min_length=3)
    advisor_id: str
    filters: Optional[dict] = None
    top_k: int = 5

class ResearchResult(BaseModel):
    id: str
    title: str
    document_type: str
    excerpt: str
    relevance_score: float
    ticker_tags: List[str]
    published_at: Optional[str]
    ai_summary: str


# ── Health ───────────────────────────────────────────────────
class ServiceStatus(BaseModel):
    status: str
    latency_ms: Optional[float] = None

class HealthResponse(BaseModel):
    status: str
    version: str
    services: dict[str, ServiceStatus]
    timestamp: str


# ── Revenue Enablement ───────────────────────────────────────
class RevenueOpportunity(BaseModel):
    client_id: str
    client_name: str
    aum: float
    segment: str
    risk_profile: str
    product: str
    action_type: str
    rationale: str
    life_event_trigger: Optional[str] = None
    estimated_revenue: float           # Advisor fee revenue (basis pts)
    estimated_aum_increase: float      # Expected new AUM from product
    priority: int                      # 1 = highest
    urgency: str                       # "immediate" | "this_month" | "this_quarter"
    status: str = "pending"            # pending | in_progress | dismissed

class RevenueRecommendationsResponse(BaseModel):
    advisor_id: str
    total_opportunities: int
    total_estimated_revenue: float
    total_estimated_aum: float
    opportunities: List[RevenueOpportunity]


# ── Scenario Simulation ──────────────────────────────────────
class SimulationRequest(BaseModel):
    client_id: str
    advisor_id: str = "adv-001"
    initial_value: float
    years: int = 10
    risk_profile: str = "moderate"
    monthly_contribution: float = 0.0

class SimulationDataPoint(BaseModel):
    year: int
    p10: float   # 10th percentile (pessimistic)
    p25: float   # 25th percentile
    p50: float   # median
    p75: float   # 75th percentile
    p90: float   # 90th percentile (optimistic)

class ScenarioResult(BaseModel):
    scenario: str                       # "bull" | "base" | "bear"
    label: str
    color: str
    annual_return_assumption: float
    volatility: float
    final_p50: float
    final_p10: float
    final_p90: float
    data_points: List[SimulationDataPoint]

class SimulationResponse(BaseModel):
    client_id: str
    initial_value: float
    years: int
    monthly_contribution: float
    risk_profile: str
    scenarios: List[ScenarioResult]
    generated_at: str
    methodology: str = "Monte Carlo (1000 paths, log-normal returns)"


# ── AI Explainability ────────────────────────────────────────
class ExplainabilityFactor(BaseModel):
    factor_name: str
    factor_value: str
    influence_direction: str    # "positive" | "negative" | "neutral"
    influence_weight: float     # 0.0 – 1.0 (normalized SHAP-style weight)
    data_source: str            # e.g. "Client Profile", "Market Data", "Compliance Rules"
    rule_reference: Optional[str] = None  # e.g. "FINRA 2111"

class ExplainabilityObject(BaseModel):
    intent: str
    confidence_score: float     # 0.0 – 1.0
    primary_factors: List[ExplainabilityFactor]
    reasoning_chain: List[str]  # Step-by-step reasoning narrative
    data_sources_used: List[str]
    model_version: str = "claude-sonnet-4"
    generated_at: str
