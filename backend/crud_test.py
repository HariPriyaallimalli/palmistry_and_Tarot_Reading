import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.core.database import SessionLocal
from app.models.user import User

def test_crud():
    db = SessionLocal()
    try:
        # Create
        new_user = User(email="test@example.com", password_hash="hashed_pw", is_active=True)
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        user_id = new_user.id
        print(f"Created User ID: {user_id}")

        # Read
        user = db.query(User).filter(User.id == user_id).first()
        print(f"Read User Email: {user.email}")

        # Update
        user.email = "updated@example.com"
        db.commit()
        
        # Verify Update
        user_updated = db.query(User).filter(User.id == user_id).first()
        print(f"Updated User Email: {user_updated.email}")

        # Delete
        db.delete(user_updated)
        db.commit()

        # Verify Delete
        user_deleted = db.query(User).filter(User.id == user_id).first()
        print(f"User is None after delete: {user_deleted is None}")
        
    except Exception as e:
        print(f"CRUD failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    test_crud()
