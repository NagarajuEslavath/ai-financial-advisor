"""LangChain tool definitions for the Advisor AI agent."""
from __future__ import annotations
from langchain_core.tools import tool
from backend.services.mock_data import (
    get_portfolio_summary, get_client_360, get_clients_for_advisor,
    run_pretrade_check, get_research_results, get_market_data,
    get_compliance_alerts,
)


@tool
def get_portfolio_overview(advisor_id: str = "adv-001") -> str:
    """Get a full portfolio overview for an advisor including AUM, P&L, sector allocation, and risk metrics."""
    data = get_portfolio_summary(advisor_id)
    lines = [
        f"Total AUM: ${data['total_aum']:,.0f}",
        f"Daily P&L: ${data['daily_pnl']:+,.0f} ({data['daily_pnl_pct']:+.2f}%)",
        f"YTD Return: {data['ytd_return']:.2f}%",
        f"Risk Score: {data['risk_score']}/10",
        f"Client Count: {data['client_count']}",
        "\nTop Gainers:",
        *[f"  {h['ticker']}: {h['pnl_pct']:+.2f}%" for h in data['top_gainers']],
        "\nTop Losers:",
        *[f"  {h['ticker']}: {h['pnl_pct']:+.2f}%" for h in data['top_losers']],
        "\nSector Allocation:",
        *[f"  {s['sector']}: {s['weight']}%" for s in data['sector_allocation'][:5]],
        "\nConcentration Alerts:",
        *[f"  ⚠ {a}" for a in data['concentration_alerts']],
    ]
    return "\n".join(lines)


@tool
def get_client_list(advisor_id: str = "adv-001") -> str:
    """Get a list of all clients for an advisor with their key metrics."""
    clients = get_clients_for_advisor(advisor_id)
    lines = [f"{'Name':<25} {'Segment':<15} {'AUM':>12} {'Risk':<15} {'Last Contact'}"]
    lines.append("-" * 80)
    for c in clients:
        lines.append(
            f"{c['name']:<25} {c['segment']:<15} ${c['aum']:>10,.0f} {c['risk_profile']:<15} {c['last_contact']}"
        )
    return "\n".join(lines)


@tool
def get_client_profile(client_id: str) -> str:
    """Get a 360-degree profile for a specific client including holdings, life events, and recommendations."""
    data = get_client_360(client_id)
    lines = [
        f"Client: {data['name']}",
        f"Segment: {data['segment']} | Risk: {data['risk_profile']} | AUM: ${data['aum']:,.0f}",
        f"Last Contact: {data['last_contact']}",
        f"\nConcentration Risks:",
        *[f"  ⚠ {r}" for r in data['concentration_risk']],
        f"\nLife Events Detected:",
        *[f"  [{e['event_type'].upper()}] {e['description']} (confidence: {e['confidence_score']:.0%})" for e in data['life_events']],
        f"\nNext-Best Actions:",
        *[f"  [{n['priority']}] {n['action_type']}: {n['rationale']}" for n in data['nba_recommendations']],
        f"\nTop Holdings:",
        *[f"  {h['ticker']}: {h['quantity']:.0f} shares @ ${h['current_price']} | P&L: {h['pnl_pct']:+.2f}%" for h in data['top_holdings'][:5]],
    ]
    return "\n".join(lines)


@tool
def check_pretrade_compliance(
    ticker: str,
    action: str,
    quantity: float,
    risk_profile: str = "moderate",
) -> str:
    """Run a pre-trade compliance check for a given trade. Action must be 'buy' or 'sell'."""
    result = run_pretrade_check(ticker, action, quantity, risk_profile)
    lines = [
        f"Pre-Trade Check: {result['verdict']} — {result['summary']}",
        f"Rules Checked: {result['rules_checked']} | Can Proceed: {result['can_proceed']}",
        "\nRule Results:",
    ]
    for r in result['rule_results']:
        icon = "✅" if r['verdict'] == "PASS" else ("⛔" if r['verdict'] == "FAIL" else "⚠️")
        lines.append(f"  {icon} [{r['rule_code']}] {r['rule_type']}: {r['reason']} ({r['regulation_ref']})")
    return "\n".join(lines)


@tool
def search_research_documents(query: str) -> str:
    """Search the research knowledge base for documents relevant to a given query."""
    results = get_research_results(query)
    if not results:
        return "No research documents found for the given query."
    lines = [f"Research results for: '{query}'\n"]
    for i, r in enumerate(results[:5], 1):
        lines.append(f"{i}. [{r['document_type'].upper()}] {r['title']} (Relevance: {r['relevance_score']:.0%})")
        lines.append(f"   Tickers: {', '.join(r['ticker_tags']) or 'N/A'} | Published: {r['published_at']}")
        lines.append(f"   Summary: {r['ai_summary'][:200]}")
        lines.append("")
    return "\n".join(lines)


@tool
def get_live_market_data(tickers: str = "") -> str:
    """Get live market data for all tracked tickers, or filter by a comma-separated list."""
    data = get_market_data()
    if tickers:
        wanted = {t.strip().upper() for t in tickers.split(",")}
        data = [d for d in data if d['ticker'] in wanted]
    lines = [f"{'Ticker':<8} {'Price':>10} {'Change':>10} {'Sector'}"]
    lines.append("-" * 50)
    for d in data[:20]:
        icon = "▲" if d['change_pct'] >= 0 else "▼"
        lines.append(f"{d['ticker']:<8} ${d['last_price']:>8.2f} {icon}{abs(d['change_pct']):>7.2f}% {d['sector']}")
    return "\n".join(lines)


@tool
def get_compliance_violations(advisor_id: str = "adv-001") -> str:
    """Get current open compliance violations and alerts for an advisor."""
    alerts = get_compliance_alerts(advisor_id)
    lines = ["Current Compliance Violations:\n"]
    for a in alerts:
        severity_icon = {"critical": "🔴", "high": "🟠", "medium": "🟡", "low": "🟢"}.get(a['severity'], "⚪")
        lines.append(f"{severity_icon} [{a['rule_code']}] {a['description']}")
        lines.append(f"   Client: {a['client_name']} | Status: {a['status']} | Detected: {a['detected_at'][:10]}")
        lines.append(f"   Action Required: {a['required_action']}")
        lines.append("")
    return "\n".join(lines)


@tool
def generate_client_brief(client_name: str, advisor_id: str = "adv-001") -> str:
    """Generate a pre-meeting brief for a client by name. Returns key talking points and action items."""
    clients = get_clients_for_advisor(advisor_id)
    client = next((c for c in clients if client_name.lower() in c['name'].lower()), None)
    if not client:
        return f"Client '{client_name}' not found in your book. Available clients: {', '.join(c['name'] for c in clients[:5])}..."
    profile = get_client_360(client['id'])
    lines = [
        f"## Pre-Meeting Brief: {profile['name']}",
        f"📋 Segment: {profile['segment']} | Risk: {profile['risk_profile']} | AUM: ${profile['aum']:,.0f}",
        f"📅 Last Contact: {profile['last_contact']}",
        f"\n### Key Discussion Points:",
        "1. Portfolio performance review",
        *[f"2. Life event follow-up: {e['event_type']} — {e['description']}" for e in profile['life_events'][:2]],
        f"\n### Next-Best Actions to Present:",
        *[f"- {n['action_type']}: {n['rationale']}" for n in profile['nba_recommendations'][:3]],
        f"\n### Compliance Notes:",
        *[f"- ⚠ {r}" for r in profile['concentration_risk']],
    ]
    return "\n".join(lines)
