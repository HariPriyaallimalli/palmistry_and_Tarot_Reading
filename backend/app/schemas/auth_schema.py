from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models.user import UserRole

# Shared properties
class UserBase(BaseModel):
    email: EmailStr

# User Register Schema
class UserCreate(UserBase):
    password: str = Field(..., min_length=6, description="Password must be at least 6 characters long")

# User Update/Response Schemas
class UserResponse(UserBase):
    id: UUID
    role: UserRole
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User Profile Schemas
class ProfileBase(BaseModel):
    full_name: str
    age_group: Optional[str] = None
    interests: List[str] = []
    spiritual_goals: List[str] = []
    date_of_birth: Optional[str] = None
    time_of_birth: Optional[str] = None
    gender: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    occupation: Optional[str] = None
    education: Optional[str] = None
    relationship_status: Optional[str] = None
    main_concern: Optional[str] = None
    additional_notes: Optional[str] = None
    preferred_language: Optional[str] = "en"

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    age_group: Optional[str] = None
    interests: Optional[List[str]] = None
    spiritual_goals: Optional[List[str]] = None
    avatar_url: Optional[str] = None
    date_of_birth: Optional[str] = None
    time_of_birth: Optional[str] = None
    gender: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    occupation: Optional[str] = None
    education: Optional[str] = None
    relationship_status: Optional[str] = None
    main_concern: Optional[str] = None
    additional_notes: Optional[str] = None
    preferred_language: Optional[str] = None

class ProfileResponse(ProfileBase):
    id: UUID
    user_id: UUID
    avatar_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
