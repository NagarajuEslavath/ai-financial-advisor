"""Intent classification router for the Advisor AI agent."""
from __future__ import annotations
import re
from typing import Tuple

# Intent keyword mapping
INTENT_KEYWORDS: dict[str, list[str]] = {
    "PORTFOLIO_QUERY": [
        "portfolio", "aum", "holdings", "p&l", "pnl", "performance", "return",
        "allocation", "rebalance", "gain", "loss", "position", "sector", "asset",
        "weight", "exposure", "ytd", "drawdown", "benchmark",
    ],
    "CLIENT_INTEL": [
        "client", "customer", "household", "360", "profile", "contact",
        "last meeting", "life event", "relationship", "meeting", "brief",
        "harrington", "walsh", "kim", "vance", "caldwell", "rodriguez",
    ],
    "COMPLIANCE_CHECK": [
        "compliance", "rule", "regulation", "suitability", "restricted",
        "violation", "pre-trade", "pretrade", "sec", "finra", "flag",
        "breach", "audit", "kyc", "aml", "pdl", "margin",
    ],
    "RESEARCH_SEARCH": [
        "research", "report", "analysis", "earnings", "outlook", "thesis",
        "note", "document", "find", "search", "paper", "commentary",
    ],
    "MARKET_QUERY": [
        "market", "price", "stock", "ticker", "rate", "fed", "macro",
        "economy", "news", "today", "etf", "bond", "equity", "spx",
        "nasdaq", "yield", "inflation", "gdp",
    ],
    "CLIENT_BRIEF": [
        "brief", "prepare", "meeting", "talking points", "prep", "agenda",
    ],
}

# Intent display names
INTENT_LABELS = {
    "PORTFOLIO_QUERY": "Portfolio",
    "CLIENT_INTEL": "Client Intel",
    "COMPLIANCE_CHECK": "Compliance",
    "RESEARCH_SEARCH": "Research",
    "MARKET_QUERY": "Market Data",
    "CLIENT_BRIEF": "Client Brief",
    "GENERAL": "General",
}

# Intent-to-tool mapping
INTENT_TOOL_MAP = {
    "PORTFOLIO_QUERY": "get_portfolio_overview",
    "CLIENT_INTEL": "get_client_list",
    "COMPLIANCE_CHECK": "get_compliance_violations",
    "RESEARCH_SEARCH": "search_research_documents",
    "MARKET_QUERY": "get_live_market_data",
    "CLIENT_BRIEF": "generate_client_brief",
}


def classify_intent(message: str) -> Tuple[str, float]:
    """
    Classify user intent from a message.
    Returns (intent_code, confidence_score).
    """
    msg_lower = message.lower()
    # Remove punctuation for keyword matching
    clean = re.sub(r"[^\w\s]", " ", msg_lower)
    
    scores: dict[str, int] = {}
    for intent, keywords in INTENT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in clean)
        if score > 0:
            scores[intent] = score
    
    if not scores:
        return "GENERAL", 0.5
    
    best_intent = max(scores, key=scores.get)
    max_score = scores[best_intent]
    total_keywords = len(INTENT_KEYWORDS[best_intent])
    confidence = min(0.5 + (max_score / total_keywords), 0.99)
    
    return best_intent, round(confidence, 2)


def get_intent_label(intent: str) -> str:
    """Return a human-readable label for an intent code."""
    return INTENT_LABELS.get(intent, intent)


def get_suggested_tool(intent: str) -> str | None:
    """Return the primary LangChain tool for a given intent."""
    return INTENT_TOOL_MAP.get(intent)


def extract_entities(message: str) -> dict:
    """
    Extract named entities like tickers, client names, and amounts from a message.
    Returns a dict of entity types to extracted values.
    """
    entities: dict = {}
    
    # Extract ticker symbols (uppercase 1-5 letter words)
    tickers = re.findall(r'\b([A-Z]{1,5})\b', message)
    known_tickers = {
        "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "JPM", "BAC", "JNJ",
        "UNH", "XOM", "V", "PG", "HD", "MA", "TSLA", "SPY", "QQQ",
        "AGG", "VNQ", "GLD", "IWM", "TLT", "HYG", "LQD",
    }
    found_tickers = [t for t in tickers if t in known_tickers]
    if found_tickers:
        entities["tickers"] = found_tickers
    
    # Extract dollar amounts
    amounts = re.findall(r'\$[\d,]+(?:\.\d+)?(?:[KMB])?', message)
    if amounts:
        entities["amounts"] = amounts
    
    # Extract percentages
    percentages = re.findall(r'\d+(?:\.\d+)?%', message)
    if percentages:
        entities["percentages"] = percentages
    
    return entities
