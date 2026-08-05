from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime


class AnalysisResult(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    placement_score: int = Field(..., ge=0, le=100)
    executive_summary: str
    matching_skills: list[str]
    missing_keywords: list[str]
    strengths: list[str]
    weaknesses: list[str]
    improvement_suggestions: list[str]
    recommended_roles: list[str]


class AnalysisResponse(BaseModel):
    id: str
    job_title: str
    company_name: str | None
    job_description: str          # needed by interview generator; not shown in UI
    created_at: datetime
    result: AnalysisResult


class AnalysisListItem(BaseModel):
    id: str
    job_title: str
    company_name: str | None
    ats_score: int
    placement_score: int
    executive_summary: str
    created_at: datetime


class InterviewQuestion(BaseModel):
    question: str
    category: Literal["behavioral", "technical", "situational"]
    difficulty: Literal["easy", "medium", "hard"]
    tip: str


class InterviewResponse(BaseModel):
    id: str
    analysis_id: str
    role: str
    questions: list[InterviewQuestion]
    created_at: datetime
