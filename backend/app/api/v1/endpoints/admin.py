from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User, UserProfile, UserStatus, UserRole
from app.models.system import ActivityLog
from app.schemas.auth_schema import UserResponse, UserCreate
from app.core import security

router = APIRouter()


# ─── User Read ─────────────────────────────────────────────────────────────

@router.get("/users", response_model=List[UserResponse])
def admin_get_all_users(
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    return users


# ─── Create Admin ─────────────────────────────────────────────────────────

class AdminCreate(BaseModel):
    email: EmailStr
    password: str

@router.post("/users/admin", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def admin_create_admin_user(
    user_in: AdminCreate,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="A user with this email already exists.")

    new_admin = User(
        email=user_in.email,
        password_hash=security.get_password_hash(user_in.password),
        role=UserRole.ADMIN,
        is_active=True,
        status=UserStatus.ACTIVE
    )
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)

    log = ActivityLog(
        user_id=admin_user.id,
        action="admin_user_created",
        details=f"Created admin account: {new_admin.email}",
        resource_type="UserManagement"
    )
    db.add(log)
    db.commit()

    return new_admin


# ─── Edit User ────────────────────────────────────────────────────────────

class UserEdit(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = None
    status: Optional[UserStatus] = None

@router.put("/users/{user_id}", response_model=UserResponse)
def admin_edit_user(
    user_id: UUID,
    user_in: UserEdit,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if user_in.full_name is not None:
        user.full_name = user_in.full_name
        # Also sync to profile
        profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
        if profile:
            profile.full_name = user_in.full_name
    if user_in.email is not None:
        # Check email uniqueness
        conflict = db.query(User).filter(User.email == user_in.email, User.id != user_id).first()
        if conflict:
            raise HTTPException(status_code=400, detail="Email already in use.")
        user.email = user_in.email
    if user_in.is_active is not None:
        user.is_active = user_in.is_active
    if user_in.status is not None:
        user.status = user_in.status

    db.add(user)

    log = ActivityLog(
        user_id=admin_user.id,
        action="user_edited",
        details=f"Edited user {user.email}",
        resource_type="UserManagement"
    )
    db.add(log)
    db.commit()
    db.refresh(user)
    return user


# ─── Toggle Block/Unblock ─────────────────────────────────────────────────

@router.patch("/users/{user_id}/status", response_model=UserResponse)
def admin_toggle_user_active_status(
    user_id: UUID,
    active: bool,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    user.is_active = active
    # Use BLOCKED (not INACTIVE) when deactivating
    user.status = UserStatus.ACTIVE if active else UserStatus.BLOCKED
    db.add(user)

    action = "user_unblocked" if active else "user_blocked"
    log = ActivityLog(
        user_id=admin_user.id,
        action=action,
        details=f"{'Unblocked' if active else 'Blocked'} user {user.email}",
        resource_type="UserManagement"
    )
    db.add(log)

    db.commit()
    db.refresh(user)
    return user


# ─── Reset Password ───────────────────────────────────────────────────────

class PasswordReset(BaseModel):
    new_password: str

@router.post("/users/{user_id}/reset-password")
def admin_reset_user_password(
    user_id: UUID,
    payload: PasswordReset,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    user.password_hash = security.get_password_hash(payload.new_password)
    db.add(user)

    log = ActivityLog(
        user_id=admin_user.id,
        action="password_reset",
        details=f"Admin reset password for user {user.email}",
        resource_type="UserManagement"
    )
    db.add(log)
    db.commit()

    return {"message": f"Password for {user.email} has been reset successfully."}


# ─── Delete User ──────────────────────────────────────────────────────────

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_user(
    user_id: UUID,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    email = user.email
    db.delete(user)

    log = ActivityLog(
        user_id=admin_user.id,
        action="user_deleted",
        details=f"Deleted user {email}",
        resource_type="UserManagement"
    )
    db.add(log)

    db.commit()
    return None


# ─── Metrics ──────────────────────────────────────────────────────────────

@router.get("/metrics")
def admin_get_system_metrics(
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).filter(User.role == UserRole.USER).count()
    active_users = db.query(User).filter(User.role == UserRole.USER, User.is_active == True).count()
    blocked_users = db.query(User).filter(User.role == UserRole.USER, User.status == UserStatus.BLOCKED).count()

    from app.models.reading import ReadingSession, ReadingType, PalmReading, TarotReading, CombinedReading
    from app.models.system import Report
    from datetime import datetime, timedelta, timezone

    total_palm = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.PALMISTRY).count()
    total_tarot = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.TAROT).count()
    total_combined = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.SYNTHESIZED).count()

    reports_generated = db.query(Report).count()

    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    todays_users = db.query(User).filter(User.role == UserRole.USER, User.created_at >= today_start).count()
    monthly_users = db.query(User).filter(User.role == UserRole.USER, User.created_at >= month_start).count()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "blocked_users": blocked_users,
        "palm_readings": total_palm,
        "tarot_readings": total_tarot,
        "combined_readings": total_combined,
        "reports_generated": reports_generated,
        "todays_users": todays_users,
        "monthly_users": monthly_users,
    }


# ─── Activity Logs ────────────────────────────────────────────────────────

@router.get("/activity-logs")
def admin_get_activity_logs(
    skip: int = 0,
    limit: int = 100,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).offset(skip).limit(limit).all()
    result = []
    for log in logs:
        actor = db.query(User).filter(User.id == log.user_id).first()
        result.append({
            "id": str(log.id),
            "action": log.action,
            "details": log.details,
            "resource_type": log.resource_type,
            "actor_email": actor.email if actor else "System",
            "created_at": log.created_at.isoformat() if log.created_at else None
        })
    return result


# ─── Reports ──────────────────────────────────────────────────────────────

from app.models.system import Report
import json
import io
import datetime
from fastapi.responses import StreamingResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors


@router.get("/reports")
def admin_get_reports(
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    reports = db.query(Report).order_by(Report.generated_at.desc()).all()
    return [{
        "id": str(r.id),
        "name": f"System Analytics ({r.report_type})",
        "type": r.report_type,
        "date": r.generated_at.strftime('%Y-%m-%d'),
        "size": f"{len(json.dumps(r.data)) / 1024:.1f} KB"
    } for r in reports]


@router.post("/reports/generate")
def admin_generate_report(
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    from app.models.reading import ReadingSession, ReadingType
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    blocked_users = db.query(User).filter(User.status == UserStatus.BLOCKED).count()
    total_readings = db.query(ReadingSession).count()
    palm_readings = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.PALMISTRY).count()
    tarot_readings = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.TAROT).count()
    synth_readings = db.query(ReadingSession).filter(ReadingSession.reading_type == ReadingType.SYNTHESIZED).count()

    data = {
        "Total Users": total_users,
        "Active Users": active_users,
        "Blocked Users": blocked_users,
        "Total Readings": total_readings,
        "Palm Readings": palm_readings,
        "Tarot Readings": tarot_readings,
        "Synthesized Readings": synth_readings,
        "Generated At": datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }

    report = Report(
        report_type="SystemAnalytics",
        data=data
    )
    db.add(report)

    log = ActivityLog(
        user_id=admin_user.id,
        action="report_generated",
        details="Generated SystemAnalytics report",
        resource_type="Report"
    )
    db.add(log)
    db.commit()
    db.refresh(report)

    return {"message": "Report generated successfully", "id": str(report.id)}


@router.get("/reports/{report_id}/download")
def admin_download_report(
    report_id: UUID,
    admin_user: User = Depends(dependencies.get_current_active_admin),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    # Header background
    c.setFillColor(colors.HexColor('#1a0533'))
    c.rect(0, height - 100, width, 100, fill=True, stroke=False)

    # Title
    c.setFillColor(colors.HexColor('#e0b230'))
    c.setFont("Helvetica-Bold", 22)
    c.drawString(50, height - 55, "Aura Intelligence — System Analytics Report")

    c.setFillColor(colors.HexColor('#a083db'))
    c.setFont("Helvetica", 11)
    c.drawString(50, height - 80, f"Report Type: {report.report_type}  |  Generated: {report.generated_at.strftime('%Y-%m-%d %H:%M UTC')}")

    # Divider
    c.setStrokeColor(colors.HexColor('#7a22c4'))
    c.setLineWidth(1)
    c.line(50, height - 110, width - 50, height - 110)

    # Data
    y_pos = height - 140
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(50, y_pos, "Platform Statistics")
    y_pos -= 25

    c.setFont("Helvetica", 12)
    for key, val in report.data.items():
        if y_pos < 80:
            c.showPage()
            y_pos = height - 60
        c.setFillColor(colors.HexColor('#4c1d95'))
        c.rect(45, y_pos - 5, width - 90, 20, fill=True, stroke=False)
        c.setFillColor(colors.HexColor('#e0e0e0'))
        c.drawString(55, y_pos + 2, f"{key}:")
        c.setFillColor(colors.white)
        c.drawRightString(width - 55, y_pos + 2, str(val))
        y_pos -= 28

    # Footer
    c.setFillColor(colors.HexColor('#6b7280'))
    c.setFont("Helvetica", 9)
    c.drawCentredString(width / 2, 40, "Aura Intelligence Platform — Confidential Admin Report")

    c.save()
    buffer.seek(0)

    headers = {
        'Content-Disposition': f'attachment; filename="admin_report_{report_id}.pdf"'
    }
    return StreamingResponse(buffer, media_type="application/pdf", headers=headers)
