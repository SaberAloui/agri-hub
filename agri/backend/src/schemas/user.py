from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from src.models.enums import UserRole, SubscriptionStatus, BillingCycle

class UserBase(BaseModel):
    name: str = Field(..., max_length=255)
    email: EmailStr
    role: UserRole = UserRole.USER
    farm_name: str = Field(..., max_length=255)
    avatar_initials: Optional[str] = Field(None, max_length=5)

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserOut(UserBase):
    id: str
    status: SubscriptionStatus
    last_login: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
