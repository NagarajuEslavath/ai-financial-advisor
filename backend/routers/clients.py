"""Clients router."""
from fastapi import APIRouter
from backend.services.mock_data import get_clients_for_advisor, get_client_360

router = APIRouter()

@router.get("/{advisor_id}")
async def list_clients(advisor_id: str, segment: str = None, risk_profile: str = None, search: str = None):
    clients = get_clients_for_advisor(advisor_id)
    if segment:
        clients = [c for c in clients if c["segment"] == segment]
    if risk_profile:
        clients = [c for c in clients if c["risk_profile"] == risk_profile]
    if search:
        s = search.lower()
        clients = [c for c in clients if s in c["name"].lower() or s in c["email"].lower()]
    return {"clients": clients, "total": len(clients)}

@router.get("/{client_id}/360")
async def client_360(client_id: str):
    return get_client_360(client_id)

@router.get("/{advisor_id}/nba")
async def next_best_actions(advisor_id: str):
    from backend.services.mock_data import NBA_ACTIONS, get_clients_for_advisor
    import random
    clients = get_clients_for_advisor(advisor_id)
    nbas = []
    for i, client in enumerate(clients[:5]):
        action = NBA_ACTIONS[i % len(NBA_ACTIONS)]
        nbas.append({"client_id": client["id"], "client_name": client["name"], "aum": client["aum"], "action_type": action[0], "rationale": action[1], "product": action[2], "priority": action[3], "status": "pending"})
    return {"recommendations": nbas, "total": len(nbas)}
