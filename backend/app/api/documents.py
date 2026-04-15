"""Documents API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from app.core.auth import get_current_user
from app.db.supabase_client import get_supabase

router = APIRouter()


@router.get("")
async def list_documents(user: dict = Depends(get_current_user)):
    """List all documents for the current user."""
    sb = get_supabase()
    result = sb.table("documents").select("*").eq(
        "user_id", user["id"]
    ).order("created_at", desc=True).execute()
    
    return result.data


@router.get("/{doc_id}")
async def get_document(doc_id: str, user: dict = Depends(get_current_user)):
    """Get a single document."""
    sb = get_supabase()
    result = sb.table("documents").select("*").eq("id", doc_id).eq("user_id", user["id"]).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return result.data[0]


@router.delete("/{doc_id}")
async def delete_document(doc_id: str, user: dict = Depends(get_current_user)):
    """Delete a document."""
    sb = get_supabase()
    
    # Get storage path first
    doc = sb.table("documents").select("storage_path").eq("id", doc_id).eq("user_id", user["id"]).execute()
    if doc.data and doc.data[0].get("storage_path"):
        sb.storage.from_("documents").remove([doc.data[0]["storage_path"]])
    
    sb.table("documents").delete().eq("id", doc_id).eq("user_id", user["id"]).execute()
    return {"status": "deleted"}
