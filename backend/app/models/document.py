"""Pydantic models for Document API."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum


class DocCategoryEnum(str, Enum):
    finance = "finance"
    identity = "identity"
    education = "education"
    medical = "medical"
    legal = "legal"
    other = "other"


class DocumentResponse(BaseModel):
    id: str
    user_id: str
    filename: str
    storage_path: str
    mime_type: Optional[str]
    file_size: Optional[int]
    category: str
    extracted_metadata: dict
    ai_summary: Optional[str]
    expiry_date: Optional[datetime]
    created_at: datetime
