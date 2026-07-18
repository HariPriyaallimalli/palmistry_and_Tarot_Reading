from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User, UserProfile
from app.schemas.auth_schema import ProfileResponse, ProfileUpdate

router = APIRouter()

@router.get("/profile", response_model=ProfileResponse)
def get_user_profile(
    current_user: User = Depends(dependencies.get_current_authenticated_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return profile

@router.put("/profile", response_model=ProfileResponse)
def update_user_profile(
    profile_in: ProfileUpdate,
    current_user: User = Depends(dependencies.get_current_authenticated_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")
    
    # Update fields dynamically
    update_data = profile_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)
        
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

import os
import shutil
import uuid
from fastapi import UploadFile, File

UPLOAD_DIR = os.path.join("static", "avatars")

@router.post("/profile/avatar", response_model=ProfileResponse)
def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")
        
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a valid image format.")
        
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{current_user.id}_{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        profile.avatar_url = f"/static/avatars/{unique_filename}"
        db.add(profile)
        db.commit()
        db.refresh(profile)
        return profile
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=str(e))

from app.models.system import Notification

@router.get("/profile/notifications")
def get_notifications(
    current_user: User = Depends(dependencies.get_current_authenticated_user),
    db: Session = Depends(get_db)
):
    notifications = db.query(Notification).filter(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).all()
    return notifications

@router.patch("/profile/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(dependencies.get_current_authenticated_user),
    db: Session = Depends(get_db)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"status": "success"}

@router.delete("/profile/notifications/{notification_id}")
def delete_notification(
    notification_id: str,
    current_user: User = Depends(dependencies.get_current_authenticated_user),
    db: Session = Depends(get_db)
):
    import uuid as uuid_lib
    try:
        notif_uuid = uuid_lib.UUID(notification_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid notification ID.")
    notif = db.query(Notification).filter(
        Notification.id == notif_uuid,
        Notification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    db.delete(notif)
    db.commit()
    return {"status": "deleted"}
