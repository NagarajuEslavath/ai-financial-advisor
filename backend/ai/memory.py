"""Conversation memory management for the Advisor AI."""
from __future__ import annotations
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional

_MEMORY: dict[str, dict] = {}
MAX_MESSAGES = 40
SESSION_TTL_HOURS = 8


def get_history(session_id: str) -> List[Dict[str, Any]]:
    session = _MEMORY.get(session_id)
    if session is None:
        return []
    if session.get("expires_at") and datetime.utcnow() > session["expires_at"]:
        del _MEMORY[session_id]
        return []
    return session.get("messages", [])


def save_turn(session_id: str, user_message: str, assistant_response: str, metadata: Optional[dict] = None) -> None:
    if session_id not in _MEMORY:
        _MEMORY[session_id] = {
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(hours=SESSION_TTL_HOURS),
            "messages": [],
        }
    session = _MEMORY[session_id]
    session["messages"].extend([
        {"role": "user", "content": user_message, "timestamp": datetime.utcnow().isoformat()},
        {"role": "assistant", "content": assistant_response, "timestamp": datetime.utcnow().isoformat(), **(metadata or {})},
    ])
    if len(session["messages"]) > MAX_MESSAGES:
        session["messages"] = session["messages"][-MAX_MESSAGES:]
    session["expires_at"] = datetime.utcnow() + timedelta(hours=SESSION_TTL_HOURS)


def clear_session(session_id: str) -> bool:
    existed = session_id in _MEMORY
    _MEMORY.pop(session_id, None)
    return existed


def get_session_summary(session_id: str) -> dict:
    session = _MEMORY.get(session_id)
    if not session:
        return {"exists": False, "message_count": 0}
    return {
        "exists": True,
        "session_id": session_id,
        "message_count": len(session.get("messages", [])),
        "turn_count": len(session.get("messages", [])) // 2,
    }


def format_history_for_llm(history: List[Dict[str, Any]], max_turns: int = 6) -> List[Dict[str, str]]:
    recent = history[-(max_turns * 2):]
    return [{"role": m["role"], "content": m["content"]} for m in recent]
