from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime, timezone
from app.core.database import Base

class AIInterpretation(Base):
    __tablename__ = "ai_interpretations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    combined_reading_id = Column(UUID(as_uuid=True), ForeignKey("combined_readings.id", ondelete="CASCADE"), unique=True, nullable=False)
    personality_analysis = Column(String, nullable=True)
    relationship_outlook = Column(String, nullable=True)
    career_finance = Column(String, nullable=True)
    spiritual_guidance = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    combined_reading = relationship("CombinedReading", back_populates="interpretation")
    recommendations = relationship("Recommendation", back_populates="interpretation", cascade="all, delete-orphan")

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    interpretation_id = Column(UUID(as_uuid=True), ForeignKey("ai_interpretations.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(50), nullable=False) # e.g., 'Action', 'Meditation', 'Crystal'
    content = Column(String, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    interpretation = relationship("AIInterpretation", back_populates="recommendations")
