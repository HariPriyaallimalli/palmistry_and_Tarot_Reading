import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.core.database import SessionLocal
from app.models.reading import ReadingSession

db = SessionLocal()
readings = db.query(ReadingSession).all()
for r in readings:
    print(f"ID: {r.id}, Type: {r.reading_type}, User: {r.user_id}")
    print(f"Insights: {type(r.generated_insights)}")
