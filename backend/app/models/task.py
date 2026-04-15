"""Pydantic models for Task API."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum


class CategoryEnum(str, Enum):
    finance = "finance"
    health = "health"
    work = "work"
    personal = "personal"
    education = "education"
    legal = "legal"


class PriorityEnum(str, Enum):
    critical = "critical"
    high = "high"
    medium = "medium"
    low = "low"


class StatusEnum(str, Enum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"
    dismissed = "dismissed"
    overdue = "overdue"


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = None
    category: CategoryEnum = CategoryEnum.personal
    priority: PriorityEnum = PriorityEnum.medium
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    source_type: str = "manual"
    source_ref: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[CategoryEnum] = None
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None


class TaskResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str]
    category: str
    priority: str
    priority_score: float
    status: str
    due_date: Optional[datetime]
    reminder_at: Optional[datetime]
    is_recurring: bool
    ai_metadata: dict
    source_type: str
    source_ref: Optional[str]
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]


class ExtractedTask(BaseModel):
    """Task extracted by AI from text/email/document."""
    title: str
    description: Optional[str] = None
    category: CategoryEnum = CategoryEnum.personal
    due_date: Optional[str] = None
    urgency: PriorityEnum = PriorityEnum.medium
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)
    entities: dict = Field(default_factory=dict)
