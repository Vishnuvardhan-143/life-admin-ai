"""AI API endpoints — task extraction and analysis."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase
from app.services.ai_service import get_ai_service
from app.services.priority_service import priority_service

router = APIRouter()


class ExtractRequest(BaseModel):
    text: str
    source_type: str = "manual"
    source_ref: Optional[str] = None
    auto_create: bool = False  # If True, automatically create tasks


@router.post("/extract")
async def extract_tasks(
    req: ExtractRequest,
    user: dict = Depends(get_current_user),
):
    """Extract tasks from raw text using Gemini AI."""
    ai = get_ai_service()
    
    extracted = await ai.extract_tasks_from_text(
        text=req.text,
        context_date=datetime.now(timezone.utc).isoformat(),
    )
    
    if req.auto_create and extracted:
        sb = get_supabase()
        created_tasks = []
        
        for item in extracted:
            if item.get("confidence", 0) < 0.3:
                continue  # Skip low-confidence extractions
            
            due_date = item.get("due_date")
            due_dt = None
            if due_date:
                try:
                    due_dt = datetime.fromisoformat(due_date)
                except ValueError:
                    due_dt = None
            
            category = item.get("category", "personal")
            score = priority_service.calculate_priority_score(
                due_date=due_dt,
                category=category,
                source_type=req.source_type,
                ai_confidence=item.get("confidence", 0.5),
            )
            
            task_data = {
                "user_id": user["id"],
                "title": item.get("title", "Untitled task"),
                "description": item.get("description"),
                "category": category,
                "priority": item.get("urgency", "medium"),
                "priority_score": score,
                "due_date": due_date,
                "source_type": req.source_type,
                "source_ref": req.source_ref,
                "ai_metadata": {
                    "confidence": item.get("confidence", 0.5),
                    "entities": item.get("entities", {}),
                    "extraction_model": "gemini-2.0-flash",
                },
            }
            
            result = sb.table("tasks").insert(task_data).execute()
            if result.data:
                created_tasks.append(result.data[0])
        
        return {
            "extracted": extracted,
            "created_tasks": created_tasks,
            "total_extracted": len(extracted),
            "total_created": len(created_tasks),
        }
    
    return {
        "extracted": extracted,
        "total_extracted": len(extracted),
    }


@router.post("/prioritize")
async def reprioritize_tasks(user: dict = Depends(get_current_user)):
    """Re-prioritize all pending tasks."""
    sb = get_supabase()
    
    result = sb.table("tasks").select("*").eq(
        "user_id", user["id"]
    ).in_("status", ["pending", "in_progress"]).execute()
    
    updated = 0
    for task in result.data:
        due_dt = None
        if task.get("due_date"):
            try:
                due_dt = datetime.fromisoformat(task["due_date"])
            except ValueError:
                pass
        
        new_score = priority_service.calculate_priority_score(
            due_date=due_dt,
            category=task.get("category", "personal"),
            source_type=task.get("source_type", "manual"),
            ai_confidence=task.get("ai_metadata", {}).get("confidence", 0.5),
        )
        
        new_priority = priority_service.priority_label_from_score(new_score)
        
        sb.table("tasks").update({
            "priority_score": new_score,
            "priority": new_priority,
        }).eq("id", task["id"]).execute()
        
        updated += 1
    
    return {"updated": updated}


@router.get("/insights")
async def get_insights(user: dict = Depends(get_current_user)):
    """Generate AI-powered daily insights."""
    sb = get_supabase()
    ai = get_ai_service()
    
    result = sb.table("tasks").select("status, category, due_date").eq("user_id", user["id"]).execute()
    tasks = result.data
    
    now = datetime.now(timezone.utc)
    
    summary = {
        "pending": len([t for t in tasks if t["status"] in ("pending", "in_progress")]),
        "overdue": len([t for t in tasks if t.get("due_date") and datetime.fromisoformat(t["due_date"]) < now and t["status"] not in ("completed", "dismissed")]),
        "due_today": 0,  # Simplified
        "completion_rate": 0,
        "categories": {},
    }
    
    total = len(tasks)
    completed = len([t for t in tasks if t["status"] == "completed"])
    summary["completion_rate"] = round(completed / total * 100) if total else 0
    
    for t in tasks:
        cat = t.get("category", "personal")
        summary["categories"][cat] = summary["categories"].get(cat, 0) + 1
    
    insights = await ai.generate_daily_insights(summary)
    
    return {"insights": insights}
