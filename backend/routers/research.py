"""Research router."""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.services.mock_data import get_research_results

router = APIRouter()

class SearchRequest(BaseModel):
    query: str
    advisor_id: str = "adv-001"
    top_k: int = 5
    filters: Optional[dict] = None

@router.post("/search")
async def research_search(body: SearchRequest):
    results = get_research_results(body.query)
    return {"query": body.query, "results": results[:body.top_k], "total": len(results), "ai_synthesis": f"Based on {len(results)} relevant documents, here are the key insights for your query on '{body.query}': " + results[0]["ai_summary"] if results else "No results found."}

@router.get("/documents")
async def list_documents():
    docs = [
        {"id": "doc-001", "title": "NVDA Q3 2024 Earnings Analysis", "document_type": "earnings_report", "ticker_tags": ["NVDA","AMD"], "published_at": "2024-11-15"},
        {"id": "doc-002", "title": "Federal Reserve Rate Policy Outlook Q1 2025", "document_type": "market_commentary", "ticker_tags": ["TLT","AGG"], "published_at": "2025-01-08"},
        {"id": "doc-003", "title": "Mega-Cap Tech Valuation Risk", "document_type": "research_report", "ticker_tags": ["AAPL","MSFT","GOOGL"], "published_at": "2025-02-12"},
        {"id": "doc-004", "title": "Private Credit Opportunities 2025", "document_type": "product_sheet", "ticker_tags": [], "published_at": "2025-01-20"},
        {"id": "doc-005", "title": "ESG Portfolio Construction Guide", "document_type": "research_report", "ticker_tags": ["SPY","ESG"], "published_at": "2024-12-01"},
        {"id": "doc-006", "title": "Fixed Income Duration Management", "document_type": "research_report", "ticker_tags": ["TLT","AGG","LQD"], "published_at": "2025-03-05"},
        {"id": "doc-007", "title": "Alternative Asset Allocation Framework", "document_type": "product_sheet", "ticker_tags": [], "published_at": "2025-02-28"},
        {"id": "doc-008", "title": "Healthcare Sector Deep Dive Q4 2024", "document_type": "research_report", "ticker_tags": ["UNH","JNJ","ABT"], "published_at": "2025-01-15"},
    ]
    return {"documents": docs, "total": len(docs)}
