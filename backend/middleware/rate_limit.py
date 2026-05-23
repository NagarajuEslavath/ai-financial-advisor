"""Rate limiting middleware."""
from __future__ import annotations
import time
from collections import defaultdict
from fastapi import Request, HTTPException

# In-memory store: IP -> list of timestamps
_request_log: dict[str, list[float]] = defaultdict(list)

RATE_LIMIT = 60       # requests
WINDOW_SECONDS = 60   # per minute


async def rate_limit_middleware(request: Request, call_next):
    """Simple sliding window rate limiter."""
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window_start = now - WINDOW_SECONDS

    timestamps = _request_log[client_ip]
    # Remove old timestamps
    _request_log[client_ip] = [t for t in timestamps if t > window_start]

    if len(_request_log[client_ip]) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Max 60 requests/minute.")

    _request_log[client_ip].append(now)
    response = await call_next(request)
    response.headers["X-RateLimit-Limit"] = str(RATE_LIMIT)
    response.headers["X-RateLimit-Remaining"] = str(RATE_LIMIT - len(_request_log[client_ip]))
    return response
