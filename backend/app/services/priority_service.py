"""Priority scoring service for intelligent task ranking."""
from datetime import datetime, timezone
from typing import Optional


class PriorityService:
    """Calculates priority scores for tasks using urgency, category, and AI confidence."""
    
    CATEGORY_WEIGHTS = {
        "finance": 0.30,
        "legal": 0.28,
        "health": 0.25,
        "work": 0.20,
        "education": 0.15,
        "personal": 0.10,
    }
    
    SOURCE_WEIGHTS = {
        "email": 0.10,
        "document": 0.08,
        "manual": 0.05,
    }
    
    @staticmethod
    def calculate_priority_score(
        due_date: Optional[datetime],
        category: str = "personal",
        source_type: str = "manual",
        ai_confidence: float = 0.5,
    ) -> float:
        """
        Calculate a 0.0-1.0 priority score.
        
        Components:
        - Time urgency (0-0.4): How close is the deadline?
        - Category weight (0-0.3): How important is this category?
        - AI confidence (0-0.2): How sure is the AI this is actionable?
        - Source reliability (0-0.1): Where did this task come from?
        """
        score = 0.0
        
        # Time urgency (0-0.4)
        if due_date:
            now = datetime.now(timezone.utc)
            if due_date.tzinfo is None:
                due_date = due_date.replace(tzinfo=timezone.utc)
            
            hours_until_due = (due_date - now).total_seconds() / 3600
            
            if hours_until_due < 0:
                score += 0.40  # Overdue
            elif hours_until_due < 24:
                score += 0.35  # Due within 24h
            elif hours_until_due < 72:
                score += 0.25  # Due within 3 days
            elif hours_until_due < 168:
                score += 0.15  # Due within a week
            else:
                score += 0.05  # Due later
        else:
            score += 0.10  # No deadline — moderate urgency
        
        # Category weight (0-0.3)
        score += PriorityService.CATEGORY_WEIGHTS.get(category, 0.10)
        
        # AI confidence (0-0.2)
        score += max(0.0, min(1.0, ai_confidence)) * 0.2
        
        # Source reliability (0-0.1)
        score += PriorityService.SOURCE_WEIGHTS.get(source_type, 0.05)
        
        return min(round(score, 3), 1.0)
    
    @staticmethod
    def priority_label_from_score(score: float) -> str:
        """Convert a numeric score to a priority label."""
        if score >= 0.75:
            return "critical"
        elif score >= 0.55:
            return "high"
        elif score >= 0.35:
            return "medium"
        else:
            return "low"


# Singleton
priority_service = PriorityService()
