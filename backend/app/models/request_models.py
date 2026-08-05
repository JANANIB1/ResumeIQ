from pydantic import BaseModel, Field


class InterviewRequest(BaseModel):
    analysis_id: str = Field(..., description="UUID of the analysis to generate questions for")
    num_questions: int = Field(default=10, ge=5, le=20)
