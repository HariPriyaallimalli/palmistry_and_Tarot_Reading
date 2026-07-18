import enum
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Float
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime, timezone
from app.core.database import Base

class ReadingType(str, enum.Enum):
    PALMISTRY = "Palmistry"
    TAROT = "Tarot"
    SYNTHESIZED = "Synthesized"

class ReadingSession(Base):
    __tablename__ = "reading_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    reading_type = Column(Enum(ReadingType), nullable=False, default=ReadingType.SYNTHESIZED)
    
    palm_data = Column(JSONB, nullable=True)
    tarot_data = Column(JSONB, nullable=True)
    generated_insights = Column(JSONB, nullable=True)
    translations = Column(JSONB, default=dict)
    recommendations = Column(JSONB, nullable=True)
    palm_session_id = Column(UUID(as_uuid=True), ForeignKey("reading_sessions.id", ondelete="SET NULL"), nullable=True)
    tarot_session_id = Column(UUID(as_uuid=True), ForeignKey("reading_sessions.id", ondelete="SET NULL"), nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="readings")

class PalmReading(Base):
    __tablename__ = "palm_readings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(String(512), nullable=True)
    hand_type = Column(String(50), nullable=True)
    confidence_score = Column(Float, nullable=True)
    detected_lines = Column(JSONB, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="palm_readings")
    combined_readings = relationship("CombinedReading", back_populates="palm_reading", cascade="all, delete-orphan")

class TarotReading(Base):
    __tablename__ = "tarot_readings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    spread_name = Column(String(100), nullable=False)
    cards_drawn = Column(JSONB, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="tarot_readings")
    combined_readings = relationship("CombinedReading", back_populates="tarot_reading", cascade="all, delete-orphan")

class CombinedReading(Base):
    __tablename__ = "combined_readings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    palm_reading_id = Column(UUID(as_uuid=True), ForeignKey("palm_readings.id", ondelete="SET NULL"), nullable=True)
    tarot_reading_id = Column(UUID(as_uuid=True), ForeignKey("tarot_readings.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="combined_readings")
    palm_reading = relationship("PalmReading", back_populates="combined_readings")
    tarot_reading = relationship("TarotReading", back_populates="combined_readings")
    interpretation = relationship("AIInterpretation", back_populates="combined_reading", uselist=False, cascade="all, delete-orphan")

