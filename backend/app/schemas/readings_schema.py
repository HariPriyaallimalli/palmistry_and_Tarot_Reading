from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models.reading import ReadingType

class CardDrawRequest(BaseModel):
    spread_name: str = Field(..., description="Target spread layout (e.g. Single Card, Three Card, Relationship)")
    deck_id: str = Field("rider-waite", description="Esoteric deck type to use")

class CardDetail(BaseModel):
    card_id: str
    name: str
    position: int
    meaning: str
    is_upright: bool

class CardDrawResponse(BaseModel):
    spread_name: str
    cards_drawn: List[CardDetail]

class SynthesisRequest(BaseModel):
    palm_session_id: str
    tarot_session_id: str

class ScoreDetails(BaseModel):
    palm_confidence: float
    tarot_relevance: float
    personality_alignment: float
    context_relevance: float
    consistency: float
    overall_score: float

class GeneratedInsights(BaseModel):
    personality: str
    relationship: str
    career: str
    finance: str
    spiritual_guidance: str
    scoring: ScoreDetails

class ReadingSessionResponse(BaseModel):
    id: UUID
    user_id: UUID
    reading_type: ReadingType
    palm_data: Optional[dict] = None
    tarot_data: Optional[dict] = None
    generated_insights: Optional[dict] = None
    translations: Optional[dict] = None
    recommendations: Optional[list] = None
    created_at: datetime

    class Config:
        from_attributes = True
