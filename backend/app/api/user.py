"""User profile API endpoints."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase

router = APIRouter()


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    preferences: Optional[dict] = None


@router.get("/profile")
async def get_profile(user: dict = Depends(get_current_user)):
    """Get the current user's profile."""
    sb = get_supabase()
    result = sb.table("profiles").select("*").eq("id", user["id"]).execute()
    
    if not result.data:
        return {"id": user["id"], "email": user["email"]}
    
    return result.data[0]


@router.patch("/profile")
async def update_profile(
    updates: ProfileUpdate,
    user: dict = Depends(get_current_user),
):
    """Update the current user's profile."""
    sb = get_supabase()
    data = {k: v for k, v in updates.model_dump().items() if v is not None}
    
    if not data:
        return {"status": "no changes"}
    
    result = sb.table("profiles").update(data).eq("id", user["id"]).execute()
    return result.data[0] if result.data else {"status": "updated"}
