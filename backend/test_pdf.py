import asyncio
from app.core.database import SessionLocal
from app.models.reading import ReadingSession
from app.models.user import UserProfile
from app.models.system import Notification
from app.core.pdf_service import generate_reading_pdf

def test_pdf():
    db = SessionLocal()
    # Find any synthesized reading session
    session = db.query(ReadingSession).filter(ReadingSession.reading_type == 'Synthesized').first()
    
    if not session:
        print("No synthesized session found, skipping.")
        return

    profile = db.query(UserProfile).filter(UserProfile.user_id == session.user_id).first()
    
    notifications = []
    
    session_data = {
        "id": str(session.id),
        "palm_data": session.palm_data,
        "tarot_data": session.tarot_data,
        "generated_insights": session.generated_insights,
        "recommendations": session.recommendations
    }
    
    profile_dict = {
        "name": profile.full_name,
        "age_group": profile.age_group,
        "gender": profile.gender,
        "occupation": profile.occupation,
        "education": profile.education,
        "relationship_status": profile.relationship_status,
        "main_concern": profile.main_concern,
        "goals": profile.spiritual_goals
    }
    
    pdf_buffer = generate_reading_pdf(session_data, profile_dict, notifications, lang="en")
    with open("test_report_en.pdf", "wb") as f:
        f.write(pdf_buffer.read())
        
    print("Successfully generated English PDF!")
    
    pdf_buffer_te = generate_reading_pdf(session_data, profile_dict, notifications, lang="te")
    with open("test_report_te.pdf", "wb") as f:
        f.write(pdf_buffer_te.read())
        
    print("Successfully generated Telugu PDF!")

if __name__ == "__main__":
    test_pdf()
