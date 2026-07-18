from app.core.database import SessionLocal
from sqlalchemy import text

db = SessionLocal()
try:
    db.execute(text("ALTER TYPE notificationtype ADD VALUE IF NOT EXISTS 'Recommendation'"))
    db.commit()
    print("Enum updated")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
