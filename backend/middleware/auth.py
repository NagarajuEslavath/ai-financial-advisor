"""JWT authentication middleware."""
from __future__ import annotations
import os, time
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "advisor-ai-super-secret-key-change-in-prod")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480  # 8 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

# Hardcoded demo credentials (replace with DB lookup in production)
DEMO_USERS = {
    "sarah.mitchell@wealthfirm.com": {"id": "adv-001", "name": "Sarah Mitchell", "role": "advisor", "password": "Advisor@123"},
    "james.thornton@wealthfirm.com": {"id": "adv-002", "name": "James Thornton", "role": "advisor", "password": "Advisor@123"},
    "priya.kapoor@wealthfirm.com":   {"id": "adv-003", "name": "Priya Kapoor",   "role": "advisor", "password": "Advisor@123"},
    "marcus.chen@wealthfirm.com":    {"id": "adv-004", "name": "Marcus Chen",    "role": "compliance_officer", "password": "Comply@123"},
    "diana.okafor@wealthfirm.com":   {"id": "adv-005", "name": "Diana Okafor",   "role": "ops", "password": "Ops@12345"},
}

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def authenticate_user(email: str, password: str) -> Optional[dict]:
    user = DEMO_USERS.get(email)
    if not user:
        return None
    if password != user["password"]:  # plain compare for demo
        return None
    return user

async def get_current_user(token: Optional[str] = Depends(oauth2_scheme)) -> dict:
    if not token:
        # Return demo user for development
        return {"id": "adv-001", "name": "Sarah Mitchell", "role": "advisor", "email": "sarah.mitchell@wealthfirm.com"}
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        user = DEMO_USERS.get(email)
        if user is None:
            raise credentials_exception
        return {**user, "email": email}
    except JWTError:
        raise credentials_exception

def require_role(*roles: str):
    async def checker(current_user: dict = Depends(get_current_user)):
        if current_user["role"] not in roles:
            raise HTTPException(status_code=403, detail=f"Role '{current_user['role']}' not authorized for this resource")
        return current_user
    return checker
