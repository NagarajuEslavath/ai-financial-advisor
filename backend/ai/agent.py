"""AI orchestration: intent router, system prompts, streaming agent.

LangChain imports are lazy (inside functions) so the server starts cleanly
even when LangChain/LangSmith packages are version-mismatched or absent.
"""
from __future__ import annotations
import os, time, json, asyncio
from typing import AsyncGenerator, List, Dict, Any

# ── System Prompt ──────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are Advisor AI — an elite financial concierge for a premier broker-dealer firm.

Your persona: Professional, precise, and proactive. Think like a senior analyst who knows every client in the book. You combine deep market knowledge with intimate familiarity of each advisor's entire book of business.

Guidelines:
- Always lead with the most actionable insight
- Cite specific numbers (AUM, P&L %, ticker prices) when available from context
- Flag compliance concerns proactively — never paper over risks
- Recommend next-best-actions after answering any portfolio question
- Keep responses concise but comprehensive — no fluff
- Use markdown formatting for structured data (tables, bullet lists)
- When discussing clients, maintain strict confidentiality framing

You have access to real-time portfolio data, client CRM records, compliance rule engine, and a research knowledge base."""

# ── Intent Classification ───────────────────────────────────────────────────────
INTENT_KEYWORDS = {
    "PORTFOLIO_QUERY": ["portfolio","aum","holdings","p&l","pnl","performance","return","allocation","rebalance","gain","loss","position","sector","ytd","risk","exposure"],
    "CLIENT_INTEL":    ["client","customer","household","360","profile","contact","last meeting","life event","relationship","meeting","brief","harrington","walsh","kim","caldwell"],
    "COMPLIANCE_CHECK":["compliance","rule","regulation","suitability","restricted","violation","pre-trade","pretrade","sec","finra","flag","breach","audit","kyc","aml","pdl","margin"],
    "RESEARCH_SEARCH": ["research","report","analysis","earnings","outlook","thesis","note","document","find","search","paper","commentary"],
    "MARKET_QUERY":    ["market","price","stock","ticker","rate","fed","macro","economy","news","today","etf","bond","equity","yield","inflation"],
}

def classify_intent(message: str) -> str:
    msg_lower = message.lower()
    scores = {intent: sum(1 for kw in kws if kw in msg_lower) for intent, kws in INTENT_KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "GENERAL"


def build_context(intent: str, advisor_id: str, message: str) -> str:
    """Fetch relevant data and build a context string to inject into the LLM prompt."""
    from backend.services.mock_data import (
        get_portfolio_summary, get_clients_for_advisor,
        get_compliance_alerts, get_research_results, get_market_data,
    )
    try:
        if intent == "PORTFOLIO_QUERY":
            data = get_portfolio_summary(advisor_id)
            sectors = ", ".join(f"{s['sector']} {s['weight']}%" for s in data['sector_allocation'][:4])
            return (
                f"## Live Portfolio Context\n"
                f"- Total AUM: ${data['total_aum']:,.0f}\n"
                f"- Daily P&L: ${data['daily_pnl']:+,.0f} ({data['daily_pnl_pct']:+.2f}%)\n"
                f"- YTD Return: {data['ytd_return']:.2f}%\n"
                f"- Risk Score: {data['risk_score']}/10\n"
                f"- Top Gainers: {', '.join(h['ticker'] for h in data['top_gainers'])}\n"
                f"- Top Losers: {', '.join(h['ticker'] for h in data['top_losers'])}\n"
                f"- Alerts: {'; '.join(data['concentration_alerts'])}\n"
                f"- Sectors: {sectors}\n"
            )
        elif intent == "CLIENT_INTEL":
            clients = get_clients_for_advisor(advisor_id)
            lines = "\n".join(
                f"- {c['name']} | {c['segment'].upper()} | ${c['aum']:,.0f} | Risk: {c['risk_profile']} | Last: {c['last_contact']}"
                for c in clients[:8]
            )
            return f"## Client Book Summary\n{lines}"
        elif intent == "COMPLIANCE_CHECK":
            alerts = get_compliance_alerts(advisor_id)
            open_count = sum(1 for a in alerts if a['status'] == 'open')
            critical = sum(1 for a in alerts if a['severity'] == 'critical')
            return (
                f"## Compliance Context\n"
                f"Active rules: 20 | Open violations: {open_count} | Critical: {critical}\n"
                f"Rules: CR-001 concentration>20%, CR-002 single stock>10%, CR-003 restricted, "
                f"CR-004 options suitability, CR-012 PDL pattern."
            )
        elif intent == "RESEARCH_SEARCH":
            results = get_research_results(message)
            lines = "\n".join(
                f"- [{r['title']}] ({r['document_type']}) — {r['relevance_score']:.0%}\n  {r['ai_summary'][:120]}"
                for r in results[:4]
            )
            return f"## Research Knowledge Base Results\n{lines}"
        elif intent == "MARKET_QUERY":
            mkt = get_market_data()[:10]
            lines = "\n".join(f"- {m['ticker']}: ${m['last_price']} ({m['change_pct']:+.2f}%)" for m in mkt)
            return f"## Live Market Data\n{lines}"
    except Exception:
        pass
    return ""


def _get_llm():
    """Lazily import and instantiate LLM. Returns None if no API key or import fails."""
    anthropic_key = os.getenv("ANTHROPIC_API_KEY", "")
    openai_key = os.getenv("OPENAI_API_KEY", "")

    if anthropic_key:
        try:
            from langchain_anthropic import ChatAnthropic  # type: ignore
            return ChatAnthropic(
                model="claude-sonnet-4-20250514",
                api_key=anthropic_key,
                max_tokens=2048,
                streaming=True,
            )
        except Exception:
            pass

    if openai_key:
        try:
            from langchain_openai import ChatOpenAI  # type: ignore
            return ChatOpenAI(
                model="gpt-4o",
                api_key=openai_key,
                max_tokens=2048,
                streaming=True,
            )
        except Exception:
            pass

    return None


async def stream_ai_response(
    message: str,
    advisor_id: str,
    session_id: str,
    history: List[Dict[str, Any]],
) -> AsyncGenerator[str, None]:
    """Core streaming function — yields SSE-formatted chunks."""
    intent = classify_intent(message)
    context = build_context(intent, advisor_id, message)
    llm = _get_llm()

    if llm is None:
        # No LLM configured — use detailed mock response
        mock = _generate_mock_response(intent, message, advisor_id)
        for word in mock.split(" "):
            yield f"data: {json.dumps({'token': word + ' ', 'done': False})}\n\n"
            await asyncio.sleep(0.025)
        yield f"data: {json.dumps({'token': '', 'done': True, 'intent': intent, 'session_id': session_id, 'sources': []})}\n\n"
        return

    # Build LangChain messages
    try:
        from langchain_core.messages import HumanMessage, SystemMessage, AIMessage  # type: ignore
    except ImportError:
        mock = _generate_mock_response(intent, message, advisor_id)
        for word in mock.split(" "):
            yield f"data: {json.dumps({'token': word + ' ', 'done': False})}\n\n"
            await asyncio.sleep(0.02)
        yield f"data: {json.dumps({'token': '', 'done': True, 'intent': intent, 'session_id': session_id})}\n\n"
        return

    messages = [SystemMessage(content=SYSTEM_PROMPT)]
    for h in history[-6:]:
        if h["role"] == "user":
            messages.append(HumanMessage(content=h["content"]))
        elif h["role"] == "assistant":
            messages.append(AIMessage(content=h["content"]))
    if context:
        messages.append(SystemMessage(content=context))
    messages.append(HumanMessage(content=message))

    start = time.time()
    try:
        async for chunk in llm.astream(messages):
            token = chunk.content
            yield f"data: {json.dumps({'token': token, 'done': False})}\n\n"
        latency = int((time.time() - start) * 1000)
        yield f"data: {json.dumps({'token': '', 'done': True, 'intent': intent, 'session_id': session_id, 'latency_ms': latency, 'sources': []})}\n\n"
    except Exception as e:
        mock = _generate_mock_response(intent, message, advisor_id)
        for word in mock.split(" "):
            yield f"data: {json.dumps({'token': word + ' ', 'done': False})}\n\n"
            await asyncio.sleep(0.02)
        yield f"data: {json.dumps({'token': '', 'done': True, 'intent': intent, 'session_id': session_id, 'error': str(e)})}\n\n"


def _generate_mock_response(intent: str, message: str, advisor_id: str) -> str:
    """Detailed mock responses for when no LLM is configured."""
    from backend.services.mock_data import get_advisor
    advisor = get_advisor(advisor_id)

    responses = {
        "PORTFOLIO_QUERY": f"""## Portfolio Summary — {advisor['name']}

**Total AUM:** $485.2M across 47 client relationships

**Today's Performance:**
- Daily P&L: **+$2.87M (+0.59%)** ✅
- YTD Return: **+12.4%** vs S&P 500 benchmark **+11.8%**
- Risk Score: **6.8/10** (Moderate-Aggressive)

**Top Gainers Today:**
| Ticker | Change | Gain |
|--------|--------|------|
| NVDA | +3.21% | +$1.2M |
| AMZN | +1.55% | +$480K |
| MSFT | +1.12% | +$390K |

**⚠️ Concentration Alerts:**
- NVDA exceeds 10% threshold in 3 accounts
- Technology sector at 38% (guideline: <35%)

**Next-Best Action:** Consider trimming NVDA positions to bring concentration within compliance limits before month-end review.""",

        "CLIENT_INTEL": f"""## Client Intelligence — {advisor['name']}'s Book

**Top Clients by AUM:**
1. **George Caldwell** — $15.2M | Ultra-HNI | Conservative | ⚠️ Last contact: 34 days ago
2. **Henry Thompson** — $25.0M | Institutional | Moderate | Last contact: 5 days ago
3. **Robert Harrington** — $12.5M | Ultra-HNI | Aggressive | Last contact: 12 days ago

**🔔 Life Events Detected:**
- Catherine Walsh: Approaching retirement (18 months) — shift to income allocation
- Sophia Rodriguez: New child detected — 529 plan opportunity
- William Park: Job change signal — 401k rollover conversation needed

**📋 Top Next-Best Actions:**
1. **George Caldwell** — Schedule overdue review (34 days since contact)
2. **Catherine Walsh** — Run retirement income projection
3. **Robert Harrington** — Private equity allocation discussion""",

        "COMPLIANCE_CHECK": """## Compliance Status Report

**Current Open Violations:** 6 total (2 critical, 2 high, 2 medium)

| Rule | Client | Severity | Status |
|------|--------|----------|--------|
| CR-002 Single Stock >10% | R. Harrington | 🔴 Critical | Open |
| CR-012 PDL Pattern | D. Kim | 🔴 Critical | Under Review |
| CR-004 Options Suitability | O. Grant | 🟠 High | Open |
| CR-001 Concentration | E. Vance | 🟠 High | Open |

**⚡ Immediate Actions Required:**
1. CR-002 breach for Harrington — NVDA at 14.2%, must reduce below 10%
2. PDL account for Kim — 4th day-trade detected, contact client immediately
3. Schedule compliance review meeting before Friday close""",

        "RESEARCH_SEARCH": """## Research Results

**Most Relevant Documents:**

### 1. NVDA Q3 2024 Earnings Analysis *(Relevance: 97%)*
Semiconductor sector driven by AI chip demand. NVDA beat consensus by 18%. Data center revenue +122% YoY.
> **AI Summary:** Bullish thesis intact. Consider adding on pullbacks below $820.

### 2. Federal Reserve Rate Policy Outlook Q1 2025 *(Relevance: 91%)*
Fed signals 2 cuts in 2025 pending inflation data. Duration extension recommended.
> **AI Summary:** Position for duration extension in conservative accounts.

### 3. Mega-Cap Tech Valuation Risk *(Relevance: 88%)*
P/E compression risk for FAANG names. Rotation into value sectors likely.
> **AI Summary:** Trim tech overweight, rotate to Financials and Healthcare.""",

        "MARKET_QUERY": """## Market Summary

**Major Indices:**
| Index | Price | Change |
|-------|-------|--------|
| S&P 500 | 5,248 | +0.72% |
| NASDAQ | 16,780 | +1.04% |
| Russell 2000 | 2,013 | -0.65% |

**Top Movers in Your Book:**
- NVDA: $875.40 **+3.21%** 🔥 — AI chip demand surge
- AMZN: $198.70 **+1.55%** — AWS growth beat
- TSLA: $215.60 **-2.14%** — Production miss
- XOM: $118.20 **-1.02%** — Oil price pressure

**Macro Watch:**
- Fed holding rates — 2 cuts expected in 2025
- 10-yr Treasury: 4.31% (+3bps)
- VIX: 14.2 (Low volatility regime)""",

        "GENERAL": f"""Hello! I'm **Advisor AI**, your intelligent co-pilot for {advisor['name']}'s practice.

**I can help you with:**
- 📊 **Portfolio Analysis** — AUM summary, P&L, risk exposure, rebalancing
- 👥 **Client Intelligence** — 360° profiles, life events, next-best actions
- ⚖️ **Compliance** — Pre-trade checks, violation monitoring, audit trails
- 🔍 **Research** — Semantic search across reports, notes, and market data
- 📈 **Market Data** — Real-time prices, sector trends, macro outlook

**Suggested questions:**
- *"Summarize my book today"*
- *"Which clients need rebalancing?"*
- *"Run compliance scan for top 10 positions"*
- *"Find research on Fed rate impact on fixed income"*

What would you like to explore?""",
    }
    return responses.get(intent, responses["GENERAL"])
