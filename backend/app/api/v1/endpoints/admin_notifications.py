from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
import uuid

from app.core.database import get_db
from app.api import dependencies
from app.models.user import User
from app.models.system import Notification, NotificationType

router = APIRouter()

class NotificationCreate(BaseModel):
    user_id: Optional[uuid.UUID] = None
    title: str
    message: str
    type: NotificationType = NotificationType.SYSTEM
    send_to_all: bool = False

@router.get("/")
def get_all_notifications(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_admin: User = Depends(dependencies.get_current_active_admin)
):
    notifications = db.query(Notification).order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()
    return notifications

@router.post("/")
def create_notification(
    notif_in: NotificationCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(dependencies.get_current_active_admin)
):
    if notif_in.send_to_all:
        from app.models.user import User
        users = db.query(User).filter(User.is_active == True).all()
        created_count = 0
        for user in users:
            new_notif = Notification(
                user_id=user.id,
                title=notif_in.title,
                message=notif_in.message,
                type=notif_in.type
            )
            db.add(new_notif)
            created_count += 1
        db.commit()
        return {"message": f"Sent notification to {created_count} users"}
    else:
        if not notif_in.user_id:
            raise HTTPException(status_code=400, detail="Must provide user_id or send_to_all=True")
        
        new_notif = Notification(
            user_id=notif_in.user_id,
            title=notif_in.title,
            message=notif_in.message,
            type=notif_in.type
        )
        db.add(new_notif)
        db.commit()
        db.refresh(new_notif)
        return new_notif
