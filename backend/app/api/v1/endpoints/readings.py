from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User, UserProfile
from app.models.reading import ReadingSession, ReadingType
from app.schemas.readings_schema import SynthesisRequest, ReadingSessionResponse
from app.ml.nlp_chains import ai_chain

router = APIRouter()


from app.models.system import Notification, NotificationType

@router.post("/synthesize", response_model=ReadingSessionResponse, status_code=status.HTTP_201_CREATED)
def synthesize_spiritual_guidance(
    request: SynthesisRequest,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate a combined Palm + Tarot AI reading.
    """
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not configured yet.")

    # Fetch Palm Session
    try:
        palm_uuid = UUID(request.palm_session_id)
        tarot_uuid = UUID(request.tarot_session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid session ID format.")

    palm_session = db.query(ReadingSession).filter(
        ReadingSession.id == palm_uuid,
        ReadingSession.user_id == current_user.id,
        ReadingSession.reading_type == ReadingType.PALMISTRY
    ).first()

    if not palm_session or not palm_session.palm_data:
        raise HTTPException(status_code=404, detail="Palm reading session not found.")

    tarot_session = db.query(ReadingSession).filter(
        ReadingSession.id == tarot_uuid,
        ReadingSession.user_id == current_user.id,
        ReadingSession.reading_type == ReadingType.TAROT
    ).first()

    if not tarot_session or not tarot_session.tarot_data:
        raise HTTPException(status_code=404, detail="Tarot reading session not found.")

    profile_data = {
        "name": profile.full_name,
        "age_group": profile.age_group,
        "gender": profile.gender,
        "date_of_birth": profile.date_of_birth,
        "occupation": profile.occupation,
        "education": profile.education,
        "relationship_status": profile.relationship_status,
        "main_concern": profile.main_concern,
        "goals": profile.spiritual_goals
    }

    history_records = db.query(ReadingSession).filter(
        ReadingSession.user_id == current_user.id,
        ReadingSession.reading_type == ReadingType.SYNTHESIZED
    ).order_by(ReadingSession.created_at.desc()).limit(3).all()

    history_context = ""
    if history_records:
        summaries = []
        for r in history_records:
            date_str = r.created_at.strftime("%Y-%m-%d")
            insights = r.generated_insights
            if insights and isinstance(insights, dict):
                overall = insights.get("overall_summary", "A past reading.")
                summaries.append(f"Reading from {date_str}: {overall}")
        history_context = "\n".join(summaries)

    try:
        insights = ai_chain.generate_synthesized_reading(
            palm_session.palm_data, 
            tarot_session.tarot_data, 
            profile_data, 
            history_context
        )
        recommendations = ai_chain.generate_recommendations(insights)

        # Embed full original insights into the data objects for frontend rendering
        palm_data_complete = dict(palm_session.palm_data)
        palm_data_complete["insights"] = palm_session.generated_insights
        
        tarot_data_complete = dict(tarot_session.tarot_data)
        tarot_data_complete["insights"] = tarot_session.generated_insights

        session = ReadingSession(
            user_id=current_user.id,
            reading_type=ReadingType.SYNTHESIZED,
            palm_data=palm_data_complete,
            tarot_data=tarot_data_complete,
            generated_insights=insights,
            recommendations=recommendations,
            palm_session_id=palm_session.id,
            tarot_session_id=tarot_session.id
        )
        db.add(session)
        db.flush()

        # Create Notifications for Recommendations
        for rec in recommendations:
            notif = Notification(
                user_id=current_user.id,
                type=NotificationType.RECOMMENDATION,
                title=f"AI Recommendation: {rec.get('category', 'Insight')}",
                message=rec.get('recommendation', '')
            )
            db.add(notif)
            
        db.commit()
        db.refresh(session)
        return session
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while compiling AI insights: {str(e)}"
        )

@router.get("/{session_id}/translate", response_model=dict)
def translate_reading(
    session_id: UUID,
    lang: str,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    if lang == "en":
        reading = db.query(ReadingSession).filter(
            ReadingSession.id == session_id,
            ReadingSession.user_id == current_user.id
        ).first()
        if not reading:
            raise HTTPException(status_code=404, detail="Reading session not found.")
        return reading.generated_insights

    reading = db.query(ReadingSession).filter(
        ReadingSession.id == session_id,
        ReadingSession.user_id == current_user.id
    ).first()
    
    if not reading:
        raise HTTPException(status_code=404, detail="Reading session not found.")
        
    if reading.translations and lang in reading.translations:
        return reading.translations[lang]

    # Map lang to full language name
    lang_map = {"te": "Telugu", "hi": "Hindi"}
    target_lang = lang_map.get(lang)
    if not target_lang:
        raise HTTPException(status_code=400, detail="Unsupported language.")

    # Get Notifications for this reading (time-based heuristic or all recent)
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.type == NotificationType.RECOMMENDATION
    ).order_by(Notification.created_at.desc()).limit(10).all()

    notifications_data = [{"id": str(n.id), "title": n.title, "message": n.message} for n in notifications]

    full_session_data = {
        "generated_insights": reading.generated_insights,
        "recommendations": reading.recommendations,
        "palm_insights": reading.palm_data.get("insights") if reading.palm_data else None,
        "tarot_insights": reading.tarot_data.get("insights") if reading.tarot_data else None,
        "notifications": notifications_data
    }

    translated_data = ai_chain.translate_reading(full_session_data, target_lang)
    
    if not reading.translations:
        reading.translations = {}
    reading.translations[lang] = translated_data
    
    # Needs to flag the dictionary as modified for SQLAlchemy to pick up JSONB mutations
    from sqlalchemy.orm.attributes import flag_modified
    flag_modified(reading, "translations")
    
    db.commit()
    return translated_data


@router.get("/history", response_model=List[ReadingSessionResponse])
def get_readings_history(
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    readings = db.query(ReadingSession).filter(
        ReadingSession.user_id == current_user.id
    ).order_by(ReadingSession.created_at.desc()).all()
    return readings


@router.get("/{session_id}", response_model=ReadingSessionResponse)
def get_reading_details(
    session_id: UUID,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    reading = db.query(ReadingSession).filter(
        ReadingSession.id == session_id,
        ReadingSession.user_id == current_user.id
    ).first()
    if not reading:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reading session not found."
        )
    return reading


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reading(
    session_id: UUID,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    reading = db.query(ReadingSession).filter(
        ReadingSession.id == session_id,
        ReadingSession.user_id == current_user.id
    ).first()
    if not reading:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reading session not found."
        )
    db.delete(reading)
    db.commit()
    return None


@router.get("/{session_id}/pdf")
def download_reading_pdf(
    session_id: UUID,
    lang: str = "en",
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    from app.core.pdf_service import generate_reading_pdf
    
    reading = db.query(ReadingSession).filter(
        ReadingSession.id == session_id,
        ReadingSession.user_id == current_user.id
    ).first()
    
    if not reading:
        raise HTTPException(status_code=404, detail="Reading session not found.")
        
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="User profile not found.")
        
    # Get notifications
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.type == NotificationType.RECOMMENDATION
    ).order_by(Notification.created_at.desc()).limit(10).all()
    notifications_data = [{"title": n.title, "message": n.message} for n in notifications]

    # Handle language translations if requested language is not English
    session_data = {
        "id": str(reading.id),
        "palm_data": reading.palm_data,
        "tarot_data": reading.tarot_data,
        "generated_insights": reading.generated_insights,
        "recommendations": reading.recommendations
    }

    if lang != "en":
        # Check if translation exists in DB
        if reading.translations and lang in reading.translations:
            translated = reading.translations[lang]
            session_data.update(translated)
        else:
            # Need to call translate_reading function logic manually here or just error if not pre-translated
            # For simplicity, if they download PDF, we assume they viewed it in that language first
            # But let's just fall back to English if no translation is found to be safe, or translate on the fly
            # Here we will do on the fly translation using ai_chain if not present
            lang_map = {"te": "Telugu", "hi": "Hindi"}
            target_lang = lang_map.get(lang)
            if target_lang:
                try:
                    full_for_trans = {
                        "generated_insights": reading.generated_insights,
                        "recommendations": reading.recommendations,
                        "palm_insights": reading.palm_data.get("insights") if reading.palm_data else None,
                        "tarot_insights": reading.tarot_data.get("insights") if reading.tarot_data else None,
                        "notifications": notifications_data
                    }
                    translated_data = ai_chain.translate_reading(full_for_trans, target_lang)
                    session_data.update(translated_data)
                    # Cache it
                    if not reading.translations:
                        reading.translations = {}
                    reading.translations[lang] = translated_data
                    from sqlalchemy.orm.attributes import flag_modified
                    flag_modified(reading, "translations")
                    db.commit()
                except Exception as e:
                    pass
                    # Fallback to English insights
                    pass
    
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
    
    pdf_buffer = generate_reading_pdf(session_data, profile_dict, notifications_data, lang=lang)
    
    headers = {
        'Content-Disposition': f'attachment; filename="reading_report_{session_id}.pdf"'
    }
    return StreamingResponse(pdf_buffer, media_type="application/pdf", headers=headers)

