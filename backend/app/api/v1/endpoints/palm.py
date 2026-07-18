from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
import os
import shutil
import uuid
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User
from app.schemas.palm_schema import PalmAnalysisResponse
from app.ml.cv_pipeline import palm_pipeline

router = APIRouter()

UPLOAD_DIR = os.path.join("static", "palms")

@router.post("/upload", response_model=PalmAnalysisResponse, status_code=status.HTTP_202_ACCEPTED)
def upload_palm_image(
    file: UploadFile = File(...),
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify file is an image
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file must be a valid image format."
        )

    # Ensure output upload directory exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    # Generate unique filename to avoid namespace collisions
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{current_user.id}_{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    try:
        # Save file to local storage
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Execute MediaPipe and OpenCV pipeline
        analysis_result = palm_pipeline.analyze_palm(file_path)
        
        # Override temporary path with public web path
        analysis_result["image_url"] = f"/static/palms/{unique_filename}"
        
        # Fetch user profile for context
        from app.models.user import UserProfile
        profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
        profile_data = {
            "name": profile.full_name if profile else "Seeker",
            "age_group": profile.age_group if profile else None,
            "gender": profile.gender if profile else None,
            "date_of_birth": profile.date_of_birth if profile else None,
            "occupation": profile.occupation if profile else None,
            "education": profile.education if profile else None,
            "relationship_status": profile.relationship_status if profile else None,
            "main_concern": profile.main_concern if profile else None,
            "goals": profile.spiritual_goals if profile else []
        }
        
        # Generate NLP reading
        from app.ml.nlp_chains import ai_chain
        from app.models.reading import ReadingSession, ReadingType
        reading_text = ai_chain.generate_palm_reading(analysis_result, profile_data)
        
        analysis_result["reading"] = reading_text
        
        # Save reading session
        session = ReadingSession(
            user_id=current_user.id,
            reading_type=ReadingType.PALMISTRY,
            palm_data=analysis_result,
            tarot_data=None,
            generated_insights=reading_text
        )
        db.add(session)
        db.commit()
        db.refresh(session)
        
        analysis_result["id"] = str(session.id)
        
        return analysis_result
    except Exception as e:
        # Clean up file if processing failed
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while analyzing the palm image: {str(e)}"
        )
