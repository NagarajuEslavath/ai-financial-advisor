# Advisor AI — Intelligent Agent

Enterprise-grade AI concierge system for financial advisor broker-dealer firms.

```
┌─────────────────────────────────────────────────────────────────┐
│                     ADVISOR AI ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────────┤
│  Browser / Advisor                                               │
│       │                                                          │
│  ┌────▼────────────────────────────────────┐                    │
│  │  Next.js 14 Frontend (localhost:3000)   │                    │
│  │  Dashboard · Chat · Clients · Portfolio │                    │
│  │  Compliance · Research                  │                    │
│  └────┬────────────────────────────────────┘                    │
│       │ REST + SSE + WebSocket                                   │
│  ┌────▼────────────────────────────────────┐                    │
│  │  FastAPI Backend (localhost:8000)        │                    │
│  │  JWT Auth · Rate Limiting · CORS         │                    │
│  │  /api/chat  /api/portfolio  /api/clients │                    │
│  │  /api/compliance  /api/research          │                    │
│  └────┬──────┬──────┬──────┬───────────────┘                    │
│       │      │      │      │                                     │
│  ┌────▼─┐ ┌──▼──┐ ┌─▼──┐ ┌▼──────────────────┐                │
│  │Claude│ │ RAG │ │Rule│ │   Data Layer       │                │
│  │ API  │ │     │ │Eng.│ │ PostgreSQL :5432    │                │
│  │(SSE) │ │Open │ │    │ │ Redis      :6379    │                │
│  │      │ │Srch │ │    │ │ OpenSearch  :9200   │                │
│  │GPT-4o│ │:9200│ │    │ │ Kafka      :29092   │                │
│  └──────┘ └─────┘ └────┘ └────────────────────┘                │
└─────────────────────────────────────────────────────────────────┘
```

## Quick Start (Development — No Docker)

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
cp ../.env.example ../.env   # add your ANTHROPIC_API_KEY
uvicorn backend.main:app --reload --port 8000
```

API docs: http://localhost:8000/api/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

## Quick Start (Docker)

```bash
cp .env.example .env
# Add API keys to .env
docker compose up -d
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/api/docs
- OpenSearch: http://localhost:9200

## Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| sarah.mitchell@wealthfirm.com | Advisor@123 | advisor |
| james.thornton@wealthfirm.com | Advisor@123 | advisor |
| marcus.chen@wealthfirm.com | Comply@123 | compliance_officer |
| diana.okafor@wealthfirm.com | Ops@12345 | ops |

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | JWT login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/chat` | SSE streaming chat |
| GET | `/api/chat/suggested-prompts` | Prompt suggestions |
| GET | `/api/portfolio/{advisor_id}/summary` | Portfolio metrics |
| POST | `/api/portfolio/rebalance` | Rebalancing trades |
| GET | `/api/clients/{advisor_id}` | Client list |
| GET | `/api/clients/{client_id}/360` | Client 360 view |
| POST | `/api/compliance/pretrade` | Pre-trade check |
| GET | `/api/compliance/alerts` | Violation alerts |
| GET | `/api/compliance/rules` | Policy rules |
| GET | `/api/compliance/audit-log` | Audit trail |
| POST | `/api/research/search` | Semantic search |
| GET | `/api/research/documents` | Document library |
| GET | `/api/alerts/recent` | Recent alerts |
| WS | `/api/alerts/stream` | Live alert WebSocket |
| GET | `/health` | System health check |

## Features

- **AI Chat**: Streaming responses via Claude claude-sonnet-4, intent routing, RAG context injection
- **Portfolio**: Real-time P&L, asset allocation charts, live mock ticker feed, concentration alerts
- **Clients**: 360° view, life event detection, next-best-action recommendations
- **Compliance**: Pre-trade rule engine (20 rules), violation monitoring, full audit log
- **Research**: Semantic search with AI-generated synthesis, document library

## AI Without API Keys

The system works fully without API keys — it falls back to richly detailed mock responses that demonstrate every feature. Add keys to `.env` for real LLM streaming.
