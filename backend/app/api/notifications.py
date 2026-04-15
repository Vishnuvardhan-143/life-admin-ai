"""Notifications API endpoints."""
from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase

router = APIRouter()


@router.get("")
async def list_notifications(user: dict = Depends(get_current_user)):
    """List notifications for the current user."""
    sb = get_supabase()
    result = sb.table("notifications").select(
        "*, tasks(title, category, priority)"
    ).eq("user_id", user["id"]).order("created_at", desc=True).limit(50).execute()
    
    return result.data


@router.patch("/{notification_id}/read")
async def mark_read(notification_id: str, user: dict = Depends(get_current_user)):
    """Mark a notification as read."""
    sb = get_supabase()
    sb.table("notifications").update({"is_read": True}).eq(
        "id", notification_id
    ).eq("user_id", user["id"]).execute()
    return {"status": "read"}


@router.post("/read-all")
async def mark_all_read(user: dict = Depends(get_current_user)):
    """Mark all notifications as read."""
    sb = get_supabase()
    sb.table("notifications").update({"is_read": True}).eq(
        "user_id", user["id"]
    ).eq("is_read", False).execute()
    return {"status": "all_read"}
