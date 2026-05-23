"""Chat router — SSE streaming endpoint."""
from __future__ import annotations
import json, uuid, asyncio
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
from backend.ai.agent import stream_ai_response

router = APIRouter()

# In-memory session store (replace with Redis in production)
_sessions: dict[str, List[dict]] = {}

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    advisor_id: str = "adv-001"
    context_type: str = "general"

@router.post("/chat")
async def chat(body: ChatRequest):
    session_id = body.session_id or str(uuid.uuid4())
    history = _sessions.get(session_id, [])

    async def event_stream():
        full_response = ""
        detected_intent = "GENERAL"
        async for chunk in stream_ai_response(body.message, body.advisor_id, session_id, history):
            yield chunk
            # Capture token and intent from chunk
            try:
                data = chunk.replace("data: ", "").strip()
                if data:
                    parsed = json.loads(data)
                    if parsed.get("token"):
                        full_response += parsed["token"]
                    if parsed.get("intent"):
                        detected_intent = parsed["intent"]
            except Exception:
                pass

        # Generate SHAP-style explainability object
        from backend.services.mock_data import generate_explainability
        explainability = generate_explainability(
            intent=detected_intent,
            advisor_id=body.advisor_id,
        )

        # Emit a final explainability event
        yield f"data: {json.dumps({'explainability': explainability, 'done': True, 'intent': detected_intent})}\n\n"

        # Update history
        history.append({"role": "user", "content": body.message})
        history.append({"role": "assistant", "content": full_response})
        _sessions[session_id] = history[-20:]  # keep last 20 messages

    return StreamingResponse(event_stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

@router.get("/chat/history/{session_id}")
async def get_history(session_id: str):
    return {"session_id": session_id, "messages": _sessions.get(session_id, []), "count": len(_sessions.get(session_id, []))}

@router.delete("/chat/history/{session_id}")
async def clear_history(session_id: str):
    _sessions.pop(session_id, None)
    return {"cleared": True, "session_id": session_id}

@router.get("/chat/suggested-prompts")
async def suggested_prompts():
    return {"prompts": [
        "Summarize my book today",
        "Top 3 risks in my portfolio",
        "Which clients need rebalancing?",
        "Flag any compliance issues",
        "Who hasn't been contacted in 30+ days?",
        "Find research on interest rate impact",
        "What life events were recently detected?",
        "Prepare me for my meeting with Robert Harrington",
    ]}
