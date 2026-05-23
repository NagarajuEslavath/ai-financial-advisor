"""Mock data service — realistic financial data for all endpoints."""
from __future__ import annotations
import random, uuid, math
from datetime import datetime, timedelta, date
from typing import List, Dict, Any

random.seed(42)

ADVISORS = [
    {"id": "adv-001", "name": "Sarah Mitchell", "email": "sarah.mitchell@wealthfirm.com", "branch": "New York", "aum": 485000000, "role": "advisor"},
    {"id": "adv-002", "name": "James Thornton", "email": "james.thornton@wealthfirm.com", "branch": "Chicago", "aum": 312000000, "role": "advisor"},
    {"id": "adv-003", "name": "Priya Kapoor", "email": "priya.kapoor@wealthfirm.com", "branch": "San Francisco", "aum": 620000000, "role": "advisor"},
    {"id": "adv-004", "name": "Marcus Chen", "email": "marcus.chen@wealthfirm.com", "branch": "Boston", "aum": 198000000, "role": "compliance_officer"},
    {"id": "adv-005", "name": "Diana Okafor", "email": "diana.okafor@wealthfirm.com", "branch": "New York", "aum": 0, "role": "ops"},
]

TICKERS = {
    "equity": [
        ("AAPL","Apple Inc.","Technology",182.50,0.85),
        ("MSFT","Microsoft Corp.","Technology",415.20,1.12),
        ("GOOGL","Alphabet Inc.","Technology",176.30,-0.43),
        ("AMZN","Amazon.com Inc.","Consumer Discretionary",198.70,1.55),
        ("NVDA","NVIDIA Corp.","Technology",875.40,3.21),
        ("JPM","JPMorgan Chase","Financials",198.60,0.32),
        ("BAC","Bank of America","Financials",39.80,-0.55),
        ("JNJ","Johnson & Johnson","Healthcare",152.40,-0.18),
        ("UNH","UnitedHealth Group","Healthcare",489.30,0.74),
        ("XOM","Exxon Mobil","Energy",118.20,-1.02),
        ("V","Visa Inc.","Financials",278.50,0.61),
        ("PG","Procter & Gamble","Consumer Staples",162.30,0.28),
        ("HD","Home Depot","Consumer Discretionary",378.90,0.95),
        ("MA","Mastercard","Financials",467.20,0.83),
        ("TSLA","Tesla Inc.","Consumer Discretionary",215.60,-2.14),
    ],
    "etf": [
        ("SPY","SPDR S&P 500 ETF","Broad Market",508.20,0.72),
        ("QQQ","Invesco QQQ ETF","Technology",435.80,1.04),
        ("AGG","iShares Core US Aggregate Bond","Fixed Income",96.40,-0.12),
        ("VNQ","Vanguard Real Estate ETF","Real Estate",85.60,-0.38),
        ("GLD","SPDR Gold Shares","Commodities",216.80,0.55),
        ("IWM","iShares Russell 2000 ETF","Small Cap",201.30,-0.65),
    ],
    "fixed_income": [
        ("TLT","iShares 20+ Year Treasury","Fixed Income",91.20,-0.25),
        ("HYG","iShares High Yield Corporate Bond","Fixed Income",76.80,0.15),
        ("LQD","iShares Investment Grade Corporate","Fixed Income",108.40,-0.08),
    ],
}

SECTORS = ["Technology","Financials","Healthcare","Consumer Discretionary","Consumer Staples","Energy","Industrials","Materials","Utilities","Real Estate","Communication Services"]

CLIENTS_RAW = [
    ("Robert Harrington","robert.h@email.com","ultra_hni","very_aggressive",12500000,"peak_earner"),
    ("Catherine Walsh","cathy.walsh@email.com","hni","aggressive",3800000,"pre_retirement"),
    ("David Kim","david.kim@email.com","hni","moderate",2100000,"peak_earner"),
    ("Eleanor Vance","eleanor.v@email.com","ultra_hni","moderate",8900000,"retirement"),
    ("Thomas Briggs","t.briggs@email.com","hni","conservative",1750000,"pre_retirement"),
    ("Sophia Rodriguez","sophia.r@email.com","mass_affluent","aggressive",680000,"family_builder"),
    ("William Park","will.park@email.com","mass_affluent","moderate",520000,"family_builder"),
    ("Natalie Foster","n.foster@email.com","hni","aggressive",2900000,"peak_earner"),
    ("George Caldwell","g.caldwell@email.com","ultra_hni","conservative",15200000,"retirement"),
    ("Amelia Chen","amelia.c@email.com","hni","moderate",3300000,"pre_retirement"),
    ("Patrick Sullivan","p.sullivan@email.com","mass_affluent","moderate",450000,"young_professional"),
    ("Isabella Moore","i.moore@email.com","hni","aggressive",1900000,"peak_earner"),
    ("Henry Thompson","h.thompson@email.com","institutional","moderate",25000000,"peak_earner"),
    ("Olivia Grant","o.grant@email.com","mass_affluent","conservative",310000,"family_builder"),
    ("Charles Nguyen","c.nguyen@email.com","hni","very_aggressive",4200000,"peak_earner"),
    ("Victoria Stone","v.stone@email.com","ultra_hni","moderate",7600000,"retirement"),
    ("Samuel Reed","s.reed@email.com","mass_affluent","aggressive",595000,"young_professional"),
    ("Emma Lawson","e.lawson@email.com","hni","moderate",2400000,"pre_retirement"),
    ("Michael Torres","m.torres@email.com","institutional","conservative",18500000,"retirement"),
    ("Grace Hammond","g.hammond@email.com","mass_affluent","moderate",480000,"family_builder"),
]

LIFE_EVENTS = [
    ("marriage","Client recently married — review beneficiary designations and joint account options",0.94),
    ("birth","New child detected from correspondence — 529 college savings plan opportunity",0.88),
    ("retirement","Approaching retirement within 18 months — shift to income-focused allocation",0.91),
    ("home_purchase","Large down-payment transfer detected — possible home purchase",0.79),
    ("job_change","Salary direct deposit changed — likely job change, review 401k rollover",0.85),
    ("inheritance","Significant inbound wire detected — possible inheritance event",0.82),
    ("college","Child starting college soon — review 529 withdrawals and cash flow",0.90),
    ("business_sale","Large equity event detected — business liquidity event",0.87),
    ("divorce","Legal fees pattern detected — potential divorce proceeding",0.75),
    ("death","Estate documents requested — possible spousal loss",0.92),
]

NBA_ACTIONS = [
    ("Portfolio Review","Schedule annual portfolio review — last review was 14 months ago","Schedule Meeting",4),
    ("Tax-Loss Harvesting","Unrealized losses in TSLA and XOM present TLH opportunity worth ~$48K","Tax Optimization",5),
    ("Roth Conversion","Income below threshold this year — partial Roth conversion advisable","Roth IRA Conversion",4),
    ("Life Insurance Review","Term policy expiring in 6 months — review coverage needs","Insurance Review",3),
    ("529 Contribution","Child college fund on track — consider superfunding with 5-year gift election","529 Plan",3),
    ("Rebalancing","Portfolio drifted 8.2% from target — equity overweight in Technology","Rebalance Portfolio",5),
    ("Estate Planning","Trust documents not updated since 2018 — recommend estate attorney review","Estate Planning",4),
    ("CD Ladder","$500K idle cash earning 0.1% — 6-month CD ladder at 5.2% available","Cash Optimization",4),
    ("Alternative Investment","Eligible for private credit fund — 8.5% yield, 3-yr lock","Alternative Investment",3),
    ("ESG Transition","Client expressed ESG interest — screen for ESG-aligned ETF alternatives","ESG Portfolio",2),
]

COMPLIANCE_RULES = [
    ("CR-001","Equity concentration > 20% of portfolio","concentration","high","SEC Rule 17a-5",0.20),
    ("CR-002","Single stock > 10% of total holdings","concentration","critical","FINRA 4512",0.10),
    ("CR-003","Trade in restricted/watch list security","restricted_list","critical","SEC Insider Trading Regs",None),
    ("CR-004","Option trade in conservative profile account","suitability","high","FINRA 2111",None),
    ("CR-005","Margin usage exceeds 50% of account value","margin","critical","Reg T",0.50),
    ("CR-006","Short selling in IRA account","suitability","critical","IRC 408",None),
    ("CR-007","Penny stock purchase without suitability attestation","suitability","high","SEC Rule 15g-9",None),
    ("CR-008","Wire transfer to unregistered third party","aml","critical","BSA/FinCEN",None),
    ("CR-009","Trade size > 10% of average daily volume","best_execution","medium","SEC Rule 10b-5",0.10),
    ("CR-010","KYC documents expired > 24 months","kyc","medium","FINRA 4512",None),
    ("CR-011","Position in illiquid security for conservative client","suitability","high","FINRA 2111",None),
    ("CR-012","PDL pattern detected — 4th day-trade in 5 days","pdl","critical","FINRA 4210",None),
    ("CR-013","Alternative investment > 15% of liquid net worth","suitability","high","FINRA 2111",0.15),
    ("CR-014","Trade within 30 days of negative research downgrade","best_execution","medium","SEC Reg AC",None),
    ("CR-015","Cash > 20% of portfolio for > 90 days","suitability","low","Fiduciary Standard",0.20),
    ("CR-016","High-yield bond > 25% for conservative profile","suitability","high","FINRA 2111",0.25),
    ("CR-017","Churning detected — turnover ratio > 200% annualized","best_execution","critical","SEC Rule 15c1-7",2.00),
    ("CR-018","AML structuring pattern — multiple sub-$10K transfers","aml","critical","BSA 31 CFR 1020.320",None),
    ("CR-019","Leveraged ETF in retirement account","suitability","high","FINRA 2111",None),
    ("CR-020","Late trade confirmation — T+2 breach","best_execution","medium","SEC Rule 15c6-1",None),
]

def get_advisor(advisor_id: str) -> dict:
    return next((a for a in ADVISORS if a["id"] == advisor_id), ADVISORS[0])

def get_clients_for_advisor(advisor_id: str) -> List[dict]:
    """Return first 10 clients assigned to advisor (deterministic slice)."""
    idx = next((i for i, a in enumerate(ADVISORS) if a["id"] == advisor_id), 0)
    start = idx * 4
    subset = CLIENTS_RAW[start:start+10] if start < len(CLIENTS_RAW) else CLIENTS_RAW[:10]
    clients = []
    for i, (name, email, segment, risk, aum, life_stage) in enumerate(subset):
        cid = f"cli-{advisor_id[-3:]}-{i+1:02d}"
        days_ago = random.randint(1, 90)
        clients.append({
            "id": cid,
            "advisor_id": advisor_id,
            "name": name,
            "email": email,
            "segment": segment,
            "risk_profile": risk,
            "aum": aum,
            "life_stage": life_stage,
            "last_contact": (date.today() - timedelta(days=days_ago)).isoformat(),
            "onboarded_at": (date.today() - timedelta(days=random.randint(180, 1800))).isoformat(),
            "risk_score": round(random.uniform(2.5, 9.5), 1),
        })
    return clients

def get_client_360(client_id: str) -> dict:
    """Full client profile with holdings, events, NBA."""
    all_tickers = TICKERS["equity"] + TICKERS["etf"] + TICKERS["fixed_income"]
    chosen = random.sample(all_tickers, k=8)
    holdings = []
    for t, name, sector, price, chg in chosen:
        qty = round(random.uniform(10, 500), 0)
        cost = round(price * random.uniform(0.7, 1.2), 4)
        holdings.append({
            "ticker": t, "company_name": name, "sector": sector,
            "quantity": qty, "avg_cost": cost, "current_price": price,
            "market_value": round(qty * price, 2),
            "unrealized_pnl": round(qty * (price - cost), 2),
            "pnl_pct": round((price - cost) / cost * 100, 2),
        })
    events = [{"event_type": e[0], "description": e[1], "detected_at": (datetime.now() - timedelta(days=random.randint(1,60))).isoformat(), "confidence_score": e[2]} for e in random.sample(LIFE_EVENTS, k=random.randint(1, 3))]
    nbas = [{"action_type": n[0], "rationale": n[1], "product": n[2], "priority": n[3], "status": "pending"} for n in random.sample(NBA_ACTIONS, k=3)]
    return {
        "id": client_id,
        "name": "Robert Harrington",
        "email": "robert.h@email.com",
        "phone": "+1 (212) 555-0147",
        "segment": "ultra_hni",
        "risk_profile": "aggressive",
        "aum": 12500000,
        "life_stage": "peak_earner",
        "last_contact": (date.today() - timedelta(days=12)).isoformat(),
        "onboarded_at": "2019-03-15",
        "accounts": [
            {"id": "acc-001", "account_number": "WF-1029384", "account_type": "individual", "balance": 8200000},
            {"id": "acc-002", "account_number": "WF-1029385", "account_type": "trust", "balance": 4300000},
        ],
        "top_holdings": holdings[:6],
        "recent_transactions": _gen_transactions(8),
        "life_events": events,
        "nba_recommendations": nbas,
        "risk_score": 7.4,
        "concentration_risk": ["NVDA position = 14.2% of portfolio (above 10% threshold)", "Technology sector = 38% (above 35% guideline)"],
        "advisor_notes": "Long-standing client since 2019. Highly engaged. Interested in private equity and direct lending opportunities. Prefers digital communication.",
    }

def _gen_transactions(n: int) -> List[dict]:
    types = ["buy", "sell", "dividend"]
    tickers = [t[0] for t in TICKERS["equity"]]
    txns = []
    for i in range(n):
        t = random.choice(tickers)
        price = round(random.uniform(50, 900), 2)
        qty = round(random.uniform(5, 200), 0)
        txns.append({
            "id": f"txn-{i}", "ticker": t,
            "type": random.choice(types),
            "quantity": qty, "price": price,
            "total_value": round(qty * price, 2),
            "executed_at": (datetime.now() - timedelta(days=random.randint(0, 90))).isoformat(),
            "compliance_status": random.choice(["approved","approved","approved","flagged"]),
        })
    return txns

def get_portfolio_summary(advisor_id: str) -> dict:
    advisor = get_advisor(advisor_id)
    clients = get_clients_for_advisor(advisor_id)
    all_tickers = TICKERS["equity"] + TICKERS["etf"] + TICKERS["fixed_income"]
    holdings = []
    for t, name, sector, price, chg in random.sample(all_tickers, k=12):
        qty = round(random.uniform(100, 5000), 0)
        cost = round(price * random.uniform(0.75, 1.15), 4)
        mv = round(qty * price, 2)
        pnl = round(qty * (price - cost), 2)
        holdings.append({"ticker": t, "sector": sector, "quantity": qty, "avg_cost": cost, "current_price": price, "market_value": mv, "unrealized_pnl": pnl, "pnl_pct": round((price-cost)/cost*100,2)})
    holdings.sort(key=lambda x: x["pnl_pct"], reverse=True)
    sectors = {}
    total_mv = sum(h["market_value"] for h in holdings)
    for h in holdings:
        sectors[h["sector"]] = sectors.get(h["sector"], 0) + h["market_value"]
    sector_alloc = [{"sector": k, "value": v, "weight": round(v/total_mv*100, 1)} for k, v in sorted(sectors.items(), key=lambda x: -x[1])]
    return {
        "advisor_id": advisor_id,
        "advisor_name": advisor["name"],
        "total_aum": advisor["aum"],
        "daily_pnl": round(advisor["aum"] * random.uniform(-0.012, 0.018), 2),
        "daily_pnl_pct": round(random.uniform(-1.2, 1.8), 3),
        "ytd_return": round(random.uniform(4.5, 18.2), 2),
        "risk_score": round(random.uniform(5.5, 8.2), 1),
        "top_gainers": holdings[:3],
        "top_losers": holdings[-3:],
        "sector_allocation": sector_alloc,
        "asset_allocation": [
            {"class": "Equity", "weight": 62}, {"class": "Fixed Income", "weight": 18},
            {"class": "ETF", "weight": 12}, {"class": "Alternatives", "weight": 5}, {"class": "Cash", "weight": 3},
        ],
        "concentration_alerts": ["NVDA > 10% in 3 accounts", "Tech sector > 35% for 5 clients"],
        "client_count": len(clients),
    }

def get_compliance_alerts(advisor_id: str) -> List[dict]:
    alerts = []
    rules = random.sample(COMPLIANCE_RULES, k=6)
    clients = get_clients_for_advisor(advisor_id)
    for i, rule in enumerate(rules):
        client = random.choice(clients)
        alerts.append({
            "id": f"viol-{i+1:03d}",
            "severity": rule[4],
            "rule_code": rule[0],
            "description": rule[1],
            "advisor_name": get_advisor(advisor_id)["name"],
            "client_name": client["name"],
            "detected_at": (datetime.now() - timedelta(hours=random.randint(1, 72))).isoformat(),
            "status": random.choice(["open","open","under_review"]),
            "required_action": "Review and remediate within 48 hours per policy",
        })
    return alerts

def run_pretrade_check(ticker: str, action: str, quantity: float, risk_profile: str) -> dict:
    restricted = ["ENRN", "LTCM", "MEME_CORP"]
    results = []
    verdict = "PASS"
    if ticker in restricted:
        results.append({"rule_code": "CR-003", "rule_type": "restricted_list", "verdict": "FAIL", "reason": f"{ticker} is on the restricted securities list", "regulation_ref": "SEC Insider Trading Regs", "severity": "critical"})
        verdict = "FAIL"
    if risk_profile == "conservative" and action == "buy" and ticker in ["TSLA","NVDA","MSTR"]:
        results.append({"rule_code": "CR-004", "rule_type": "suitability", "verdict": "WARN", "reason": f"High-volatility security unsuitable for conservative profile", "regulation_ref": "FINRA 2111", "severity": "high"})
        verdict = "WARN" if verdict == "PASS" else verdict
    if quantity > 50000:
        results.append({"rule_code": "CR-009", "rule_type": "best_execution", "verdict": "WARN", "reason": "Order size may exceed 10% of average daily volume", "regulation_ref": "SEC Rule 10b-5", "severity": "medium"})
        verdict = "WARN" if verdict == "PASS" else verdict
    if not results:
        results.append({"rule_code": "CR-001", "rule_type": "concentration", "verdict": "PASS", "reason": "Portfolio concentration within limits", "regulation_ref": "SEC Rule 17a-5", "severity": "low"})
        results.append({"rule_code": "CR-002", "rule_type": "suitability", "verdict": "PASS", "reason": "Trade aligns with client risk profile", "regulation_ref": "FINRA 2111", "severity": "low"})
    return {
        "verdict": verdict,
        "rules_checked": len(results) + 8,
        "rule_results": results,
        "summary": f"Pre-trade check {'passed' if verdict=='PASS' else 'flagged issues'} for {action.upper()} {quantity} shares of {ticker}.",
        "can_proceed": verdict != "FAIL",
    }

def get_research_results(query: str) -> List[dict]:
    docs = [
        ("NVDA Q3 2024 Earnings Analysis","earnings_report","Semiconductor sector driven by AI chip demand. NVDA beat consensus by 18%. Data center revenue +122% YoY. Strong forward guidance.",["NVDA","AMD"],0.97),
        ("Federal Reserve Rate Policy Outlook Q1 2025","market_commentary","Fed signals 2 cuts in 2025 pending inflation data. Fixed income repositioning recommended.",["TLT","AGG","HYG"],0.91),
        ("Mega-Cap Tech Valuation Risk","research_report","P/E compression risk for FAANG. Rotation into value likely in rising rate environment.",["AAPL","MSFT","GOOGL","AMZN"],0.88),
        ("Private Credit Opportunities 2025","product_sheet","Direct lending yields 8-11%. Senior secured with covenant protections. Suitable for HNI/UHNW.",[], 0.83),
        ("ESG Portfolio Construction Guide","research_report","ESG integration methodology, screening criteria, and impact measurement frameworks.",["SPY","QQQ"],0.79),
        ("Fixed Income Duration Management","research_report","Short-duration strategy in inverted yield curve. TIPS for inflation hedge.",["TLT","AGG","LQD"],0.85),
        ("Alternative Asset Allocation Framework","product_sheet","10-15% allocation to alts improves Sharpe ratio. PE, hedge funds, real assets mix.",[], 0.81),
        ("Healthcare Sector Deep Dive","research_report","Aging demographics and GLP-1 drug pipeline drive sector outperformance.",["UNH","JNJ"],0.87),
    ]
    results = []
    for i, (title, dtype, summary, tickers, score) in enumerate(random.sample(docs, k=min(5, len(docs)))):
        results.append({
            "id": f"doc-{i+1:03d}", "title": title, "document_type": dtype,
            "excerpt": summary[:120] + "...", "relevance_score": score,
            "ticker_tags": tickers,
            "published_at": (date.today() - timedelta(days=random.randint(5, 90))).isoformat(),
            "ai_summary": summary,
        })
    results.sort(key=lambda x: -x["relevance_score"])
    return results

def get_market_data() -> List[dict]:
    data = []
    for category in TICKERS.values():
        for ticker, name, sector, price, chg in category:
            data.append({"ticker": ticker, "company_name": name, "sector": sector, "last_price": price, "change_pct": chg, "volume": random.randint(1000000, 50000000), "market_cap": round(price * random.uniform(1e9, 3e12), 0)})
    return data


# ═══════════════════════════════════════════════════════════
# REVENUE ENABLEMENT — NBA Recommendation Engine
# ═══════════════════════════════════════════════════════════

PRODUCT_CATALOG = {
    "529_plan": {
        "name": "529 College Savings Plan",
        "action_type": "Cross-sell: Education Planning",
        "base_aum_increase_pct": 0.05,   # 5% of AUM into new product
        "fee_bps": 75,                    # 75 bps annual advisory fee
        "urgency_triggers": ["birth", "college"],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["conservative", "moderate", "aggressive", "very_aggressive"],
    },
    "roth_conversion": {
        "name": "Roth IRA Conversion",
        "action_type": "Upsell: Tax Optimization",
        "base_aum_increase_pct": 0.08,
        "fee_bps": 50,
        "urgency_triggers": ["job_change", "retirement"],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["conservative", "moderate", "aggressive", "very_aggressive"],
    },
    "estate_trust": {
        "name": "Revocable Living Trust",
        "action_type": "Cross-sell: Estate Planning",
        "base_aum_increase_pct": 0.12,
        "fee_bps": 85,
        "urgency_triggers": ["marriage", "death", "inheritance"],
        "eligible_segments": ["hni", "ultra_hni", "institutional"],
        "eligible_risk": ["conservative", "moderate", "aggressive", "very_aggressive"],
    },
    "life_insurance": {
        "name": "Term Life Insurance Review",
        "action_type": "Cross-sell: Protection Planning",
        "base_aum_increase_pct": 0.03,
        "fee_bps": 120,
        "urgency_triggers": ["marriage", "birth", "home_purchase"],
        "eligible_segments": ["mass_market", "mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["conservative", "moderate", "aggressive", "very_aggressive"],
    },
    "cd_ladder": {
        "name": "CD Ladder (5.2% APY)",
        "action_type": "Upsell: Cash Optimization",
        "base_aum_increase_pct": 0.06,
        "fee_bps": 30,
        "urgency_triggers": ["inheritance", "business_sale"],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["conservative", "moderate"],
    },
    "private_credit": {
        "name": "Private Credit Fund (8.5% yield)",
        "action_type": "Upsell: Alternative Investment",
        "base_aum_increase_pct": 0.15,
        "fee_bps": 100,
        "urgency_triggers": ["business_sale", "inheritance"],
        "eligible_segments": ["hni", "ultra_hni", "institutional"],
        "eligible_risk": ["aggressive", "very_aggressive"],
    },
    "esg_portfolio": {
        "name": "ESG-Aligned Portfolio Transition",
        "action_type": "Cross-sell: Values-Based Investing",
        "base_aum_increase_pct": 0.0,
        "fee_bps": 90,
        "urgency_triggers": [],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["moderate", "aggressive", "very_aggressive"],
    },
    "annuity": {
        "name": "Fixed Indexed Annuity",
        "action_type": "Cross-sell: Guaranteed Income",
        "base_aum_increase_pct": 0.10,
        "fee_bps": 60,
        "urgency_triggers": ["retirement"],
        "eligible_segments": ["hni", "ultra_hni"],
        "eligible_risk": ["conservative", "moderate"],
    },
    "tlh": {
        "name": "Tax-Loss Harvesting",
        "action_type": "Upsell: Tax Optimization",
        "base_aum_increase_pct": 0.0,
        "fee_bps": 50,
        "urgency_triggers": [],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni", "institutional"],
        "eligible_risk": ["moderate", "aggressive", "very_aggressive"],
    },
    "home_equity": {
        "name": "Home Equity Investment Strategy",
        "action_type": "Cross-sell: Real Estate Planning",
        "base_aum_increase_pct": 0.07,
        "fee_bps": 65,
        "urgency_triggers": ["home_purchase"],
        "eligible_segments": ["mass_affluent", "hni", "ultra_hni"],
        "eligible_risk": ["moderate", "aggressive", "very_aggressive"],
    },
}

LIFE_EVENT_EMOJI = {
    "birth": "🍼",
    "marriage": "💍",
    "retirement": "🌅",
    "home_purchase": "🏠",
    "job_change": "💼",
    "inheritance": "📜",
    "college": "🎓",
    "business_sale": "🏢",
    "divorce": "⚖️",
    "death": "🕊️",
}

URGENCY_LABELS = {
    "immediate": ("immediate", 1),
    "this_month": ("this_month", 2),
    "this_quarter": ("this_quarter", 3),
}


def generate_revenue_opportunities(advisor_id: str) -> List[dict]:
    """
    NBA recommendation engine — cross-sell / upsell opportunities.
    Analyzes each client's 360-profile (segment, risk, life stage, life events)
    and maps them to the most relevant financial products.
    """
    rng = random.Random(hash(advisor_id) % (2**31))
    clients = get_clients_for_advisor(advisor_id)
    opportunities = []
    priority_counter = 1

    # Assign a life event to each client deterministically
    for i, client in enumerate(clients):
        life_event = LIFE_EVENTS[i % len(LIFE_EVENTS)]
        event_type = life_event[0]
        event_desc = life_event[1]

        # Score products for this client
        scored = []
        for prod_key, prod in PRODUCT_CATALOG.items():
            # Eligibility check
            if client["segment"] not in prod["eligible_segments"]:
                continue
            if client["risk_profile"] not in prod["eligible_risk"]:
                continue

            # Base score
            score = rng.uniform(30, 60)

            # Boost if life event matches product triggers
            event_boost = 40 if event_type in prod["urgency_triggers"] else 0
            score += event_boost

            # AUM-based revenue calculation
            aum_increase = client["aum"] * prod["base_aum_increase_pct"]
            revenue = (aum_increase * prod["fee_bps"]) / 10000

            urgency = "immediate" if event_boost > 0 else rng.choice(["this_month", "this_quarter"])

            scored.append({
                "prod_key": prod_key,
                "score": score,
                "product": prod["name"],
                "action_type": prod["action_type"],
                "rationale": _build_rationale(client, prod, event_type, event_desc, event_boost > 0),
                "life_event_trigger": f"{LIFE_EVENT_EMOJI.get(event_type, '')} {event_type.replace('_', ' ').title()}" if event_boost > 0 else None,
                "estimated_revenue": round(revenue, 0),
                "estimated_aum_increase": round(aum_increase, 0),
                "urgency": urgency,
            })

        if not scored:
            continue

        # Pick top product for this client
        scored.sort(key=lambda x: -x["score"])
        top = scored[0]

        opportunities.append({
            "client_id": client["id"],
            "client_name": client["name"],
            "aum": client["aum"],
            "segment": client["segment"],
            "risk_profile": client["risk_profile"],
            "product": top["product"],
            "action_type": top["action_type"],
            "rationale": top["rationale"],
            "life_event_trigger": top["life_event_trigger"],
            "estimated_revenue": top["estimated_revenue"],
            "estimated_aum_increase": top["estimated_aum_increase"],
            "priority": priority_counter,
            "urgency": top["urgency"],
            "status": "pending",
        })
        priority_counter += 1

    # Sort by urgency then estimated_revenue
    urgency_order = {"immediate": 0, "this_month": 1, "this_quarter": 2}
    opportunities.sort(key=lambda x: (urgency_order[x["urgency"]], -x["estimated_revenue"]))
    for i, opp in enumerate(opportunities):
        opp["priority"] = i + 1

    return opportunities


def _build_rationale(client: dict, prod: dict, event_type: str, event_desc: str, event_triggered: bool) -> str:
    if event_triggered:
        return f"{event_desc.rstrip('.')}. {prod['name']} is a strong fit given {client['name'].split()[0]}'s {client['risk_profile']} risk profile and {client['segment'].replace('_', ' ')} status."
    aum_fmt = f"${client['aum']/1e6:.1f}M" if client['aum'] >= 1e6 else f"${client['aum']/1e3:.0f}K"
    return f"{client['name'].split()[0]} holds {aum_fmt} AUM with {client['risk_profile']} risk tolerance. {prod['name']} aligns with their {client['life_stage'].replace('_', ' ')} life stage."


# ═══════════════════════════════════════════════════════════
# PORTFOLIO SIMULATION — Monte Carlo Engine
# ═══════════════════════════════════════════════════════════

SCENARIO_PARAMS = {
    "bull": {
        "label": "Bull Market",
        "color": "#10b981",
        "mu_by_risk": {"conservative": 0.09, "moderate": 0.12, "aggressive": 0.16, "very_aggressive": 0.20},
        "vol_by_risk": {"conservative": 0.08, "moderate": 0.12, "aggressive": 0.18, "very_aggressive": 0.25},
    },
    "base": {
        "label": "Base Case",
        "color": "#6366f1",
        "mu_by_risk": {"conservative": 0.05, "moderate": 0.07, "aggressive": 0.10, "very_aggressive": 0.12},
        "vol_by_risk": {"conservative": 0.06, "moderate": 0.10, "aggressive": 0.15, "very_aggressive": 0.20},
    },
    "bear": {
        "label": "Bear Market",
        "color": "#f59e0b",
        "mu_by_risk": {"conservative": 0.01, "moderate": -0.02, "aggressive": -0.05, "very_aggressive": -0.08},
        "vol_by_risk": {"conservative": 0.10, "moderate": 0.15, "aggressive": 0.22, "very_aggressive": 0.30},
    },
}

N_PATHS = 1000


def run_scenario_simulation(
    client_id: str,
    initial_value: float,
    years: int,
    risk_profile: str,
    monthly_contribution: float = 0.0,
) -> List[dict]:
    """
    Monte Carlo simulation: N_PATHS log-normal annual return paths per scenario.
    Returns P10/P25/P50/P75/P90 percentile bands for each year.
    """
    risk_key = risk_profile if risk_profile in ["conservative", "moderate", "aggressive", "very_aggressive"] else "moderate"
    # Seed for consistent demo results per client
    rng = random.Random(hash(client_id) % (2**31))
    annual_contribution = monthly_contribution * 12
    results = []

    for scenario_key, params in SCENARIO_PARAMS.items():
        mu = params["mu_by_risk"][risk_key]
        vol = params["vol_by_risk"][risk_key]

        # Log-normal drift
        log_mu = math.log(1 + mu) - 0.5 * vol ** 2

        # Simulate N paths
        paths = []
        for _ in range(N_PATHS):
            value = initial_value
            path = [value]
            for _ in range(years):
                z = rng.gauss(0, 1)
                annual_return = math.exp(log_mu + vol * z) - 1
                value = value * (1 + annual_return) + annual_contribution
                value = max(value, 0)  # floor at 0
                path.append(value)
            paths.append(path)

        # Compute percentiles per year
        data_points = []
        for yr in range(years + 1):
            year_values = sorted(p[yr] for p in paths)
            n = len(year_values)
            data_points.append({
                "year": yr,
                "p10": round(year_values[int(n * 0.10)], 0),
                "p25": round(year_values[int(n * 0.25)], 0),
                "p50": round(year_values[int(n * 0.50)], 0),
                "p75": round(year_values[int(n * 0.75)], 0),
                "p90": round(year_values[int(n * 0.90)], 0),
            })

        final_year = data_points[-1]
        results.append({
            "scenario": scenario_key,
            "label": params["label"],
            "color": params["color"],
            "annual_return_assumption": mu,
            "volatility": vol,
            "final_p50": final_year["p50"],
            "final_p10": final_year["p10"],
            "final_p90": final_year["p90"],
            "data_points": data_points,
        })

    return results


# ═══════════════════════════════════════════════════════════
# AI EXPLAINABILITY — SHAP-style Factor Generator
# ═══════════════════════════════════════════════════════════

def generate_explainability(intent: str, advisor_id: str, client_id: str = None) -> dict:
    """
    Generate a deterministic SHAP-inspired explainability object based on query intent.
    Factors are derived from real mock data to ensure coherence.
    """
    from datetime import datetime as dt
    rng = random.Random(hash(f"{intent}-{advisor_id}-{client_id}") % (2**31))
    confidence = round(rng.uniform(0.78, 0.97), 2)

    if intent == "PORTFOLIO_QUERY":
        factors = [
            {"factor_name": "Risk Score", "factor_value": f"{round(rng.uniform(5.5,8.2),1)}/10", "influence_direction": "negative", "influence_weight": round(rng.uniform(0.25,0.40),2), "data_source": "Portfolio Analytics", "rule_reference": None},
            {"factor_name": "Tech Sector Concentration", "factor_value": f"{round(rng.uniform(30,42),1)}%", "influence_direction": "negative", "influence_weight": round(rng.uniform(0.20,0.30),2), "data_source": "Holdings Data", "rule_reference": "CR-001"},
            {"factor_name": "YTD Return", "factor_value": f"+{round(rng.uniform(8,18),1)}%", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.15,0.25),2), "data_source": "Portfolio Analytics", "rule_reference": None},
            {"factor_name": "Cash Drag", "factor_value": f"{round(rng.uniform(2,8),1)}% idle", "influence_direction": "negative", "influence_weight": round(rng.uniform(0.10,0.18),2), "data_source": "Account Data", "rule_reference": "CR-015"},
            {"factor_name": "Benchmark Delta", "factor_value": f"+{round(rng.uniform(0.5,3.5),1)}% vs S&P 500", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.08,0.15),2), "data_source": "Market Data", "rule_reference": None},
        ]
        reasoning_chain = [
            "Retrieved advisor's aggregated AUM and sector allocation breakdown.",
            "Identified concentration risk: Technology sector exceeds the 35% guideline threshold.",
            "Compared YTD returns against S&P 500 benchmark; portfolio outperforming.",
            "Flagged cash drag — idle cash above 5% earning below inflation rate.",
            "Synthesized recommendation: Consider reducing Tech exposure and deploying idle cash.",
        ]
        sources = ["Portfolio Holdings DB", "Market Data Feed", "Compliance Rules Engine", "Benchmark Index Data"]

    elif intent == "CLIENT_INTEL":
        segment = rng.choice(["hni", "ultra_hni", "mass_affluent"])
        life_event = rng.choice(["birth", "retirement", "job_change", "marriage"])
        factors = [
            {"factor_name": "Life Event Signal", "factor_value": life_event.replace("_"," ").title(), "influence_direction": "positive", "influence_weight": round(rng.uniform(0.30,0.45),2), "data_source": "Life Event Detection", "rule_reference": None},
            {"factor_name": "Client Segment", "factor_value": segment.replace("_"," ").upper(), "influence_direction": "positive", "influence_weight": round(rng.uniform(0.20,0.30),2), "data_source": "Client Profile", "rule_reference": None},
            {"factor_name": "Days Since Last Contact", "factor_value": f"{rng.randint(14,90)} days", "influence_direction": "negative", "influence_weight": round(rng.uniform(0.15,0.25),2), "data_source": "CRM Data", "rule_reference": None},
            {"factor_name": "AUM Growth Rate", "factor_value": f"+{round(rng.uniform(3,15),1)}% YoY", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.10,0.18),2), "data_source": "Portfolio Analytics", "rule_reference": None},
            {"factor_name": "Risk Profile Alignment", "factor_value": f"{round(rng.uniform(70,95),0):.0f}% aligned", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.05,0.12),2), "data_source": "Suitability Engine", "rule_reference": "FINRA 2111"},
        ]
        reasoning_chain = [
            f"Detected life event signal: '{life_event.replace('_',' ')}' from correspondence analysis.",
            f"Client classified as {segment.replace('_',' ').upper()} with high engagement potential.",
            "Contact recency analysis triggered 'overdue outreach' flag.",
            "Cross-referenced product catalog for life-event-triggered opportunities.",
            "Generated prioritized NBA recommendation with estimated revenue impact.",
        ]
        sources = ["CRM System", "Life Event Detection Engine", "Client 360 Profile", "Product Suitability Rules"]

    elif intent == "COMPLIANCE_CHECK":
        rule = rng.choice(["CR-001", "CR-004", "CR-009", "CR-011", "CR-015"])
        verdict = rng.choice(["PASS", "PASS", "WARN"])
        factors = [
            {"factor_name": "Rule Match", "factor_value": rule, "influence_direction": "negative" if verdict != "PASS" else "positive", "influence_weight": round(rng.uniform(0.35,0.50),2), "data_source": "Compliance Rules Engine", "rule_reference": rule},
            {"factor_name": "Client Risk Profile", "factor_value": rng.choice(["conservative","moderate","aggressive"]).title(), "influence_direction": "positive", "influence_weight": round(rng.uniform(0.20,0.30),2), "data_source": "Client Profile", "rule_reference": "FINRA 2111"},
            {"factor_name": "Order Size", "factor_value": f"{rng.randint(100,50000)} shares", "influence_direction": "neutral", "influence_weight": round(rng.uniform(0.15,0.25),2), "data_source": "Order Management System", "rule_reference": "SEC Rule 10b-5"},
            {"factor_name": "Security Volatility", "factor_value": f"Beta {round(rng.uniform(0.8,2.4),2)}", "influence_direction": "negative", "influence_weight": round(rng.uniform(0.08,0.15),2), "data_source": "Market Data Feed", "rule_reference": None},
        ]
        reasoning_chain = [
            "Received pre-trade check request with ticker, action, quantity, and client risk profile.",
            f"Evaluated 20 active compliance rules; rule {rule} was the primary match.",
            f"Suitability assessment returned verdict: {verdict}.",
            "Cross-checked against restricted securities list — no match found.",
            f"Final verdict: {verdict}. {'Proceed with caution.' if verdict == 'WARN' else 'Trade approved.'}",
        ]
        sources = ["Compliance Rules Engine", "Restricted Securities List", "Client Profile DB", "Market Data Feed"]

    else:  # GENERAL, MARKET_QUERY, RESEARCH_SEARCH
        factors = [
            {"factor_name": "Query Relevance Score", "factor_value": f"{round(rng.uniform(0.80,0.98),2)}", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.30,0.45),2), "data_source": "RAG Retrieval Engine", "rule_reference": None},
            {"factor_name": "Knowledge Base Coverage", "factor_value": f"{rng.randint(3,8)} relevant documents", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.25,0.35),2), "data_source": "OpenSearch Index", "rule_reference": None},
            {"factor_name": "Market Data Freshness", "factor_value": "Real-time (< 15 min)", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.15,0.25),2), "data_source": "Market Data Feed", "rule_reference": None},
            {"factor_name": "Advisor Context", "factor_value": "Session history included", "influence_direction": "positive", "influence_weight": round(rng.uniform(0.05,0.15),2), "data_source": "Conversation Memory", "rule_reference": None},
        ]
        reasoning_chain = [
            "Parsed query intent and extracted key financial entities.",
            "Performed semantic RAG search across research and market data index.",
            f"Retrieved {rng.randint(3,8)} high-relevance documents (score > 0.78).",
            "Synthesized findings with advisor context and portfolio state.",
            "Generated response with citations and confidence score.",
        ]
        sources = ["Research Document Index", "Market Data Feed", "Conversation Memory", "Advisor Profile"]

    # Normalize weights to sum to 1.0
    total_w = sum(f["influence_weight"] for f in factors)
    for f in factors:
        f["influence_weight"] = round(f["influence_weight"] / total_w, 3)

    return {
        "intent": intent,
        "confidence_score": confidence,
        "primary_factors": factors,
        "reasoning_chain": reasoning_chain,
        "data_sources_used": sources,
        "model_version": "claude-sonnet-4",
        "generated_at": dt.utcnow().isoformat() + "Z",
    }

