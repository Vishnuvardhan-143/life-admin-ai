"""AI Service — Google Gemini integration for task extraction and document analysis."""
import json
import logging
from datetime import datetime
from typing import Optional

import google.generativeai as genai
from app.config import get_settings

logger = logging.getLogger(__name__)


class AIService:
    """AI-powered task extraction and document analysis using Google Gemini."""
    
    def __init__(self):
        settings = get_settings()
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model_name = settings.GEMINI_MODEL
    
    def _get_model(self):
        return genai.GenerativeModel(self.model_name)
    
    async def extract_tasks_from_text(self, text: str, context_date: Optional[str] = None) -> list[dict]:
        """Extract actionable tasks from raw text (email body, message, etc.)."""
        if not context_date:
            context_date = datetime.now().isoformat()
        
        prompt = f"""You are a personal assistant AI that extracts actionable items from text.
Analyze the following text and extract ALL tasks, deadlines, events, and financial obligations.

Current date/time: {context_date}

For each actionable item, return a JSON array with objects containing:
- "title": concise task title (max 100 chars)
- "description": brief context (max 200 chars) 
- "category": one of ["finance", "health", "work", "personal", "education", "legal"]
- "due_date": ISO 8601 format or null if no deadline detected
- "urgency": one of ["critical", "high", "medium", "low"]
- "confidence": 0.0 to 1.0 (how confident you are this is actionable)
- "entities": {{"names": [], "amounts": [], "dates": [], "locations": []}}

Rules:
- Only extract ACTIONABLE items (not newsletters, FYI, or promotional content)
- Resolve relative dates ("tomorrow", "next Monday") using the current date provided
- Mark financial amounts with currency
- If unsure whether something is actionable, set confidence < 0.5
- Return an empty array [] if nothing actionable is found
- Return ONLY the JSON array, no markdown or explanation

TEXT TO ANALYZE:
{text}

JSON RESPONSE:"""

        try:
            model = self._get_model()
            response = model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Clean markdown wrapping if present
            if result_text.startswith("```"):
                result_text = result_text.split("\n", 1)[1] if "\n" in result_text else result_text[3:]
                if result_text.endswith("```"):
                    result_text = result_text[:-3]
                result_text = result_text.strip()
            
            tasks = json.loads(result_text)
            
            if not isinstance(tasks, list):
                logger.warning("AI returned non-list response")
                return []
            
            return tasks
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AI response: {e}")
            return []
        except Exception as e:
            logger.error(f"AI extraction error: {e}")
            return []
    
    async def extract_document_metadata(self, text_content: str, filename: str) -> dict:
        """Extract metadata from a document's text content."""
        prompt = f"""Analyze this document and extract key metadata.

Document filename: {filename}

For the document, return a JSON object with:
- "category": one of ["finance", "identity", "education", "medical", "legal", "other"]
- "summary": brief 1-2 sentence summary of the document
- "expiry_date": ISO 8601 date if an expiry/renewal date is found, else null
- "extracted_fields": {{
    "names": [list of person names found],
    "dates": [list of important dates found],
    "amounts": [list of monetary amounts found],
    "id_numbers": [list of ID/reference numbers found],
    "organizations": [list of org/company names found]
  }}
- "suggested_tasks": [
    {{
      "title": "task title",
      "due_date": "ISO date or null",
      "category": "category",
      "urgency": "priority level"
    }}
  ]

Return ONLY the JSON object, no markdown or explanation.

DOCUMENT TEXT:
{text_content[:3000]}

JSON RESPONSE:"""

        try:
            model = self._get_model()
            response = model.generate_content(prompt)
            result_text = response.text.strip()
            
            if result_text.startswith("```"):
                result_text = result_text.split("\n", 1)[1] if "\n" in result_text else result_text[3:]
                if result_text.endswith("```"):
                    result_text = result_text[:-3]
                result_text = result_text.strip()
            
            return json.loads(result_text)
            
        except Exception as e:
            logger.error(f"Document metadata extraction error: {e}")
            return {
                "category": "other",
                "summary": f"Document: {filename}",
                "expiry_date": None,
                "extracted_fields": {},
                "suggested_tasks": [],
            }
    
    async def generate_daily_insights(self, tasks_summary: dict) -> list[str]:
        """Generate personalized daily insights based on user's tasks."""
        prompt = f"""Based on this user's task dashboard, generate 3-4 brief, actionable insights.

Dashboard summary:
- Pending tasks: {tasks_summary.get('pending', 0)}
- Overdue tasks: {tasks_summary.get('overdue', 0)}
- Due today: {tasks_summary.get('due_today', 0)}
- Completion rate: {tasks_summary.get('completion_rate', 0)}%
- Top categories: {tasks_summary.get('categories', {})}

Return a JSON array of insight strings. Each insight should be:
- Actionable and specific
- Under 100 characters
- Motivational but realistic

JSON RESPONSE:"""

        try:
            model = self._get_model()
            response = model.generate_content(prompt)
            result_text = response.text.strip()
            
            if result_text.startswith("```"):
                result_text = result_text.split("\n", 1)[1] if "\n" in result_text else result_text[3:]
                if result_text.endswith("```"):
                    result_text = result_text[:-3]
                result_text = result_text.strip()
            
            return json.loads(result_text)
        except Exception as e:
            logger.error(f"Insights generation error: {e}")
            return ["Start with your highest-priority task to build momentum."]


# Singleton
_ai_service: AIService | None = None


def get_ai_service() -> AIService:
    global _ai_service
    if _ai_service is None:
        _ai_service = AIService()
    return _ai_service
