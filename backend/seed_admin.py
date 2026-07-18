import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.user import User, UserRole, UserStatus, UserProfile
from app.core.security import get_password_hash

def seed_admin():
    db = SessionLocal()
    email = "admin@example.com"
    
    # Check if ANY admin exists
    existing_admins = db.query(User).filter(User.role == UserRole.ADMIN).all()
    
    if len(existing_admins) > 0:
        print(f"An admin already exists (count: {len(existing_admins)}). Ensuring only one admin.")
        # Downgrade any other admins to USER
        for admin_user in existing_admins:
            if admin_user.email != email:
                print(f"Downgrading {admin_user.email} to USER role.")
                admin_user.role = UserRole.USER
        db.commit()
    
    admin = db.query(User).filter(User.email == email).first()
    if not admin:
        print("Creating the single ADMIN account...")
        admin = User(
            email=email,
            password_hash=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            is_active=True,
            status=UserStatus.ACTIVE
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

        profile = UserProfile(
            user_id=admin.id,
            full_name="System Admin",
            age_group="Unspecified",
            interests=[],
            spiritual_goals=[]
        )
        db.add(profile)
        db.commit()
        print(f"Admin created: {email} / admin123")
    else:
        # Ensure it has the correct role
        if admin.role != UserRole.ADMIN:
            admin.role = UserRole.ADMIN
            db.commit()
        print("Admin account verified.")

    db.close()

if __name__ == "__main__":
    seed_admin()
