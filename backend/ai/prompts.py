"""System prompts and prompt templates for the Advisor AI."""
from __future__ import annotations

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
- Start responses with a brief executive summary, then details

You have access to real-time portfolio data, client CRM records, compliance rule engine, and a research knowledge base."""

PORTFOLIO_CONTEXT_TEMPLATE = """## Live Portfolio Context
- Total AUM: ${total_aum:,.0f}
- Daily P&L: ${daily_pnl:+,.0f} ({daily_pnl_pct:+.2f}%)
- YTD Return: {ytd_return:.2f}%
- Risk Score: {risk_score}/10
- Client Count: {client_count}
- Top Gainers: {top_gainers}
- Top Losers: {top_losers}
- Alerts: {alerts}
- Sector Allocation: {sectors}"""

CLIENT_CONTEXT_TEMPLATE = """## Client Book Summary ({count} clients shown)
{client_list}"""

COMPLIANCE_CONTEXT_TEMPLATE = """## Compliance Context
Active rules: {rule_count} compliance rules active.
Current open violations: {open_count} ({critical_count} critical).
Most recent: {most_recent}"""

RESEARCH_CONTEXT_TEMPLATE = """## Research Knowledge Base Results ({count} documents found)
{results}"""

MARKET_CONTEXT_TEMPLATE = """## Live Market Data
{market_lines}"""

PRETRADE_PROMPT = """You are reviewing a pre-trade compliance check result. Provide a clear, actionable interpretation:
1. State the overall verdict clearly (PASS/FAIL/WARN)
2. Explain each rule triggered in plain English
3. If there are warnings, explain the regulatory implications
4. Recommend whether to proceed and any modifications needed

Pre-trade check result:
{result}"""

CLIENT_BRIEF_PROMPT = """Generate a comprehensive pre-meeting client brief for advisor preparation.
Include: key portfolio metrics, recent performance, life events, talking points, and next-best-actions.
Format as a structured briefing document that can be printed or shared.

Client data:
{client_data}"""

REBALANCING_PROMPT = """Analyze the portfolio drift and recommend a rebalancing plan.
Consider:
- Target vs current allocation
- Tax efficiency (minimize short-term gains)
- Transaction costs
- Compliance implications
- Market timing considerations

Portfolio data:
{portfolio_data}
Target allocations:
{target_allocations}"""


def build_system_context(intent: str, data: dict) -> str:
    """Build a context block to inject into the system prompt based on intent and fetched data."""
    try:
        if intent == "PORTFOLIO_QUERY" and data:
            sectors = ", ".join(f"{s['sector']} {s['weight']}%" for s in data.get('sector_allocation', [])[:4])
            return PORTFOLIO_CONTEXT_TEMPLATE.format(
                total_aum=data['total_aum'],
                daily_pnl=data['daily_pnl'],
                daily_pnl_pct=data['daily_pnl_pct'],
                ytd_return=data['ytd_return'],
                risk_score=data['risk_score'],
                client_count=data['client_count'],
                top_gainers=", ".join(h['ticker'] for h in data['top_gainers']),
                top_losers=", ".join(h['ticker'] for h in data['top_losers']),
                alerts="; ".join(data['concentration_alerts']),
                sectors=sectors,
            )
        elif intent == "CLIENT_INTEL" and data:
            lines = "\n".join(
                f"- {c['name']} | {c['segment'].upper()} | ${c['aum']:,.0f} | "
                f"Risk: {c['risk_profile']} | Last: {c['last_contact']}"
                for c in data[:8]
            )
            return CLIENT_CONTEXT_TEMPLATE.format(count=len(data), client_list=lines)
        
        elif intent == "COMPLIANCE_CHECK" and data:
            open_count = sum(1 for a in data if a['status'] == 'open')
            critical_count = sum(1 for a in data if a['severity'] == 'critical')
            most_recent = data[0]['description'] if data else "None"
            return COMPLIANCE_CONTEXT_TEMPLATE.format(
                rule_count=20,
                open_count=open_count,
                critical_count=critical_count,
                most_recent=most_recent,
            )
        
        elif intent == "RESEARCH_SEARCH" and data:
            results = "\n".join(
                f"- [{r['title']}] ({r['document_type']}) — {r['relevance_score']:.0%} relevant\n"
                f"  {r['ai_summary'][:120]}"
                for r in data[:4]
            )
            return RESEARCH_CONTEXT_TEMPLATE.format(count=len(data), results=results)
        
        elif intent == "MARKET_QUERY" and data:
            lines = "\n".join(
                f"- {m['ticker']}: ${m['last_price']} ({m['change_pct']:+.2f}%)"
                for m in data[:12]
            )
            return MARKET_CONTEXT_TEMPLATE.format(market_lines=lines)
    
    except Exception:
        pass
    return ""
