"""Dashboard API endpoints."""
from fastapi import APIRouter, Depends
from datetime import datetime, timezone, timedelta
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase

router = APIRouter()


@router.get("")
async def get_dashboard(user: dict = Depends(get_current_user)):
    """Get daily dashboard data: stats, top tasks, insights."""
    sb = get_supabase()
    
    # Fetch all user tasks
    result = sb.table("tasks").select(
        "id, title, status, priority, priority_score, category, due_date, created_at, completed_at"
    ).eq("user_id", user["id"]).execute()
    
    tasks = result.data
    now = datetime.now(timezone.utc)
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + timedelta(days=1)
    week_end = today + timedelta(days=7)
    thirty_days_ago = now - timedelta(days=30)
    
    # Classify tasks
    pending = [t for t in tasks if t["status"] in ("pending", "in_progress")]
    completed = [t for t in tasks if t["status"] == "completed"]
    overdue = [
        t for t in tasks
        if t["due_date"] and datetime.fromisoformat(t["due_date"]) < now
        and t["status"] not in ("completed", "dismissed")
    ]
    due_today = [
        t for t in pending
        if t["due_date"] and today <= datetime.fromisoformat(t["due_date"]) < tomorrow
    ]
    due_this_week = [
        t for t in pending
        if t["due_date"] and today <= datetime.fromisoformat(t["due_date"]) < week_end
    ]
    
    # Completion rate (last 30 days)
    recent = [t for t in tasks if datetime.fromisoformat(t["created_at"]) >= thirty_days_ago]
    recent_completed = [t for t in recent if t["status"] == "completed"]
    rate = round((len(recent_completed) / len(recent) * 100)) if recent else 0
    
    # Category breakdown
    categories = {}
    for t in pending:
        cat = t["category"]
        categories[cat] = categories.get(cat, 0) + 1
    
    # Top priority tasks
    top_tasks = sorted(pending, key=lambda t: t.get("priority_score", 0), reverse=True)[:8]
    
    return {
        "totalPending": len(pending),
        "totalCompleted": len(completed),
        "totalOverdue": len(overdue),
        "dueToday": len(due_today),
        "dueThisWeek": len(due_this_week),
        "completionRate": rate,
        "categoryBreakdown": categories,
        "recentTasks": top_tasks,
    }


@router.get("/stats")
async def get_stats(user: dict = Depends(get_current_user)):
    """Get detailed statistics."""
    sb = get_supabase()
    result = sb.table("tasks").select("status, category, priority, created_at, completed_at").eq(
        "user_id", user["id"]
    ).execute()
    
    tasks = result.data
    
    status_counts = {}
    category_counts = {}
    priority_counts = {}
    
    for t in tasks:
        status_counts[t["status"]] = status_counts.get(t["status"], 0) + 1
        category_counts[t["category"]] = category_counts.get(t["category"], 0) + 1
        priority_counts[t["priority"]] = priority_counts.get(t["priority"], 0) + 1
    
    return {
        "byStatus": status_counts,
        "byCategory": category_counts,
        "byPriority": priority_counts,
        "total": len(tasks),
    }
