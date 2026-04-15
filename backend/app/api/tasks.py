"""Tasks API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from datetime import datetime
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase
from app.models.task import TaskCreate, TaskUpdate, TaskResponse
from app.services.priority_service import priority_service

router = APIRouter()


@router.get("")
async def list_tasks(
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: str = Query("priority_score"),
    sort_order: str = Query("desc"),
    user: dict = Depends(get_current_user),
):
    """List tasks with optional filters."""
    sb = get_supabase()
    query = sb.table("tasks").select("*").eq("user_id", user["id"])
    
    if status and status != "all":
        query = query.eq("status", status)
    if category and category != "all":
        query = query.eq("category", category)
    if priority and priority != "all":
        query = query.eq("priority", priority)
    if search:
        query = query.or_(f"title.ilike.%{search}%,description.ilike.%{search}%")
    
    ascending = sort_order == "asc"
    query = query.order(sort_by, desc=not ascending)
    
    result = query.execute()
    return result.data


@router.post("")
async def create_task(
    task: TaskCreate,
    user: dict = Depends(get_current_user),
):
    """Create a new task."""
    sb = get_supabase()
    
    ai_confidence = 0.5 if task.source_type == "manual" else 0.8
    score = priority_service.calculate_priority_score(
        due_date=task.due_date,
        category=task.category.value,
        source_type=task.source_type,
        ai_confidence=ai_confidence,
    )
    
    data = {
        "user_id": user["id"],
        "title": task.title,
        "description": task.description,
        "category": task.category.value,
        "priority": task.priority.value,
        "priority_score": score,
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "reminder_at": task.reminder_at.isoformat() if task.reminder_at else None,
        "source_type": task.source_type,
        "source_ref": task.source_ref,
    }
    
    result = sb.table("tasks").insert(data).execute()
    return result.data[0]


@router.get("/{task_id}")
async def get_task(
    task_id: str,
    user: dict = Depends(get_current_user),
):
    """Get a single task with its sources."""
    sb = get_supabase()
    result = sb.table("tasks").select("*, task_sources(*)").eq("id", task_id).eq("user_id", user["id"]).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return result.data[0]


@router.patch("/{task_id}")
async def update_task(
    task_id: str,
    updates: TaskUpdate,
    user: dict = Depends(get_current_user),
):
    """Update a task."""
    sb = get_supabase()
    
    data = {k: v for k, v in updates.model_dump().items() if v is not None}
    
    # Convert enums to values
    for key in ["category", "priority", "status"]:
        if key in data and hasattr(data[key], "value"):
            data[key] = data[key].value
    
    # Convert datetime fields
    for key in ["due_date", "reminder_at"]:
        if key in data and isinstance(data[key], datetime):
            data[key] = data[key].isoformat()
    
    if not data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = sb.table("tasks").update(data).eq("id", task_id).eq("user_id", user["id"]).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return result.data[0]


@router.post("/{task_id}/complete")
async def complete_task(
    task_id: str,
    user: dict = Depends(get_current_user),
):
    """Mark a task as completed."""
    sb = get_supabase()
    result = sb.table("tasks").update({
        "status": "completed",
        "completed_at": datetime.utcnow().isoformat(),
    }).eq("id", task_id).eq("user_id", user["id"]).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return result.data[0]


@router.post("/{task_id}/dismiss")
async def dismiss_task(
    task_id: str,
    user: dict = Depends(get_current_user),
):
    """Dismiss a task."""
    sb = get_supabase()
    result = sb.table("tasks").update({
        "status": "dismissed",
    }).eq("id", task_id).eq("user_id", user["id"]).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return result.data[0]


@router.delete("/{task_id}")
async def delete_task(
    task_id: str,
    user: dict = Depends(get_current_user),
):
    """Delete a task."""
    sb = get_supabase()
    sb.table("tasks").delete().eq("id", task_id).eq("user_id", user["id"]).execute()
    return {"status": "deleted"}
