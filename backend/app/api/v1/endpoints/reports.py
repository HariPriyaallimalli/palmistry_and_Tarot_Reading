from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User
import io
import datetime

# Import reportlab
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch

router = APIRouter()

@router.get("/download")
def download_user_report(
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch user profile and history
    from app.models.user import UserProfile
    from app.models.reading import ReadingSession
    
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    readings = db.query(ReadingSession).filter(ReadingSession.user_id == current_user.id).order_by(ReadingSession.created_at.desc()).all()
    
    # Generate PDF in memory
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Draw Title
    c.setFont("Helvetica-Bold", 24)
    c.drawString(72, height - 72, f"Spiritual Report: {profile.full_name}")
    
    c.setFont("Helvetica", 12)
    c.drawString(72, height - 100, f"Generated on: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M')}")
    
    c.drawString(72, height - 130, f"Total Readings: {len(readings)}")
    
    # Simple summary
    y_pos = height - 160
    c.setFont("Helvetica-Bold", 14)
    c.drawString(72, y_pos, "Recent Readings")
    y_pos -= 20
    
    c.setFont("Helvetica", 11)
    for reading in readings[:25]:
        if y_pos < 72:
            c.showPage()
            y_pos = height - 72
        
        date_str = reading.created_at.strftime('%Y-%m-%d')
        reading_type_str = reading.reading_type.name if hasattr(reading.reading_type, 'name') else str(reading.reading_type)
        c.drawString(72, y_pos, f"- {date_str} - {reading_type_str}")
        y_pos -= 20
    
    c.save()
    buffer.seek(0)
    
    headers = {
        'Content-Disposition': 'attachment; filename="spiritual_report.pdf"'
    }
    return StreamingResponse(buffer, media_type="application/pdf", headers=headers)
