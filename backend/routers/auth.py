"""Auth router — login endpoint."""
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from backend.middleware.auth import authenticate_user, create_access_token

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
async def login(body: LoginRequest):
    user = authenticate_user(body.email, body.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    token = create_access_token({"sub": body.email, "role": user["role"], "advisor_id": user["id"]})
    return {"access_token": token, "token_type": "bearer", "advisor_id": user["id"], "role": user["role"], "name": user["name"]}

@router.get("/me")
async def me():
    return {"id": "adv-001", "name": "Sarah Mitchell", "role": "advisor", "email": "sarah.mitchell@wealthfirm.com", "branch": "New York", "aum": 485000000}
