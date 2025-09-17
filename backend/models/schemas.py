from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum

class LLMProvider(str, Enum):
    OLLAMA = "ollama"
    OPENROUTER = "openrouter"
    OPENAI = "openai"
    GEMINI = "gemini"

class SummarizationRequest(BaseModel):
    text: str = Field(..., description="Text to summarize", min_length=10)
    max_length: Optional[int] = Field(150, description="Maximum length of summary")
    provider: Optional[LLMProvider] = Field(LLMProvider.OPENROUTER, description="LLM provider to use")

class SummarizationResponse(BaseModel):
    summary: str
    original_length: int
    summary_length: int
    provider_used: str

class QARequest(BaseModel):
    question: str = Field(..., description="Question to ask", min_length=3)
    context: Optional[str] = Field(None, description="Optional context for the question")
    document_ids: Optional[List[str]] = Field(None, description="Document IDs to search in")
    provider: Optional[LLMProvider] = Field(LLMProvider.OPENROUTER, description="LLM provider to use")

class QAResponse(BaseModel):
    question: str
    answer: str
    sources: Optional[List[str]]
    confidence: Optional[float]
    provider_used: str

class LearningGoal(BaseModel):
    topic: str
    proficiency_level: str = Field(..., description="beginner, intermediate, or advanced")
    time_commitment: str = Field(..., description="hours per week")

class LearningPathRequest(BaseModel):
    goals: List[LearningGoal]
    background: Optional[str] = Field(None, description="User's background and experience")
    preferred_learning_style: Optional[str] = Field(None, description="visual, auditory, kinesthetic, reading")
    duration_weeks: Optional[int] = Field(12, description="Desired duration in weeks")
    provider: Optional[LLMProvider] = Field(LLMProvider.OPENROUTER, description="LLM provider to use")

class LearningStep(BaseModel):
    week: int
    title: str
    description: str
    resources: List[str]
    estimated_hours: int

class LearningPathResponse(BaseModel):
    path_title: str
    total_duration_weeks: int
    steps: List[LearningStep]
    prerequisites: List[str]
    provider_used: str

class DocumentUploadResponse(BaseModel):
    document_id: str
    filename: str
    file_size: int
    status: str
    message: str

class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
    status_code: int