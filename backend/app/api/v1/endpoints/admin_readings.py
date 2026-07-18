from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid

from app.core.database import get_db
from app.api import dependencies

from app.models.reading import ReadingSession
from app.models.user import User

router = APIRouter()

@router.get("/")
def get_all_readings(
    skip: int = 0,
    limit: int = 100,
    reading_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(dependencies.get_current_active_admin)
):
    query = db.query(ReadingSession)
    if reading_type:
        query = query.filter(ReadingSession.reading_type == reading_type)
    
    readings = query.order_by(ReadingSession.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for r in readings:
        user = db.query(User).filter(User.id == r.user_id).first()
        result.append({
            "id": str(r.id),
            "user_id": str(r.user_id),
            "user_email": user.email if user else "Unknown",
            "reading_type": r.reading_type,
            "created_at": r.created_at
        })
    return result

@router.get("/user/{user_id}")
def get_user_readings(
    user_id: uuid.UUID,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: User = Depends(dependencies.get_current_active_admin)
):
    readings = db.query(ReadingSession).filter(ReadingSession.user_id == user_id)\
        .order_by(ReadingSession.created_at.desc()).offset(skip).limit(limit).all()
        
    return [{
        "id": str(r.id),
        "reading_type": r.reading_type,
        "created_at": r.created_at,
        "palm_data": r.palm_data,
        "tarot_data": r.tarot_data,
        "generated_insights": r.generated_insights
    } for r in readings]
