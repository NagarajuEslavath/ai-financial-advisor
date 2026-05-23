"""RAG pipeline — semantic search and document retrieval."""
from __future__ import annotations
from typing import List, Dict, Any
from backend.services.mock_data import get_research_results


def retrieve_documents(query: str, top_k: int = 5, filters: dict | None = None) -> List[Dict[str, Any]]:
    """
    Retrieve relevant documents for a query.
    In production, this calls OpenSearch/vector DB.
    For now, uses the mock data service.
    """
    results = get_research_results(query)
    if filters:
        doc_type = filters.get("document_type")
        if doc_type:
            results = [r for r in results if r.get("document_type") == doc_type]
        tickers = filters.get("tickers", [])
        if tickers:
            results = [r for r in results if any(t in r.get("ticker_tags", []) for t in tickers)]
    return results[:top_k]


def rerank_results(query: str, results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Rerank results by relevance score (mock: already sorted)."""
    return sorted(results, key=lambda x: x.get("relevance_score", 0), reverse=True)


def generate_synthesis(query: str, results: List[Dict[str, Any]]) -> str:
    """Generate an AI synthesis from retrieved documents."""
    if not results:
        return "No relevant documents found in the knowledge base for this query."
    top = results[0]
    summaries = " ".join(r["ai_summary"] for r in results[:3])
    return (
        f"Based on {len(results)} relevant documents, here are the key insights for '{query}': "
        f"{top['ai_summary']} "
        f"Additional context from related documents: {summaries[:300]}..."
        if len(summaries) > 300 else summaries
    )


def run_rag_pipeline(query: str, top_k: int = 5, filters: dict | None = None) -> Dict[str, Any]:
    """End-to-end RAG pipeline: retrieve, rerank, synthesize."""
    raw_results = retrieve_documents(query, top_k=top_k * 2, filters=filters)
    reranked = rerank_results(query, raw_results)[:top_k]
    synthesis = generate_synthesis(query, reranked)
    return {
        "query": query,
        "results": reranked,
        "total_retrieved": len(raw_results),
        "total_returned": len(reranked),
        "ai_synthesis": synthesis,
    }
