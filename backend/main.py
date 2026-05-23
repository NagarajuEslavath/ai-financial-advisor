"""FastAPI application — main entrypoint."""
from __future__ import annotations
import os, time
from datetime import datetime
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.routers import chat, portfolio, clients, compliance, research, alerts, auth, revenue, simulation

app = FastAPI(
    title="Advisor AI API",
    description="Intelligent AI concierge for financial advisor broker-dealer firms",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", os.getenv("FRONTEND_URL", "*")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request timing middleware
@app.middleware("http")
async def add_timing(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(round((time.time() - start) * 1000, 2))
    return response

# Routers
app.include_router(auth.router,       prefix="/api/auth",       tags=["Authentication"])
app.include_router(chat.router,       prefix="/api",            tags=["Chat"])
app.include_router(portfolio.router,  prefix="/api/portfolio",  tags=["Portfolio"])
app.include_router(clients.router,    prefix="/api/clients",    tags=["Clients"])
app.include_router(compliance.router, prefix="/api/compliance", tags=["Compliance"])
app.include_router(research.router,   prefix="/api/research",   tags=["Research"])
app.include_router(alerts.router,     prefix="/api/alerts",     tags=["Alerts"])
app.include_router(revenue.router,    prefix="/api/revenue",    tags=["Revenue Enablement"])
app.include_router(simulation.router, prefix="/api/simulation", tags=["Portfolio Simulation"])


@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "services": {
            "api":        {"status": "up"},
            "postgres":   {"status": "up" if os.getenv("DATABASE_URL") else "mock"},
            "redis":      {"status": "up" if os.getenv("REDIS_URL") else "mock"},
            "opensearch": {"status": "up" if os.getenv("OPENSEARCH_URL") else "mock"},
            "anthropic":  {"status": "configured" if os.getenv("ANTHROPIC_API_KEY") else "not_configured"},
            "openai":     {"status": "configured" if os.getenv("OPENAI_API_KEY") else "not_configured"},
        },
    }

@app.get("/", tags=["Root"])
async def root():
    return {"message": "Advisor AI API v1.0.0 — see /api/docs"}
