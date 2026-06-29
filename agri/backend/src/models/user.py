import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, Optional
from datetime import datetime

from src.db.base_class import Base, TimestampMixin, generate_uuid
from src.models.enums import UserRole, SubscriptionStatus, BillingCycle

class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    email: Mapped[str] = mapped_column(sa.String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(sa.Enum(UserRole), default=UserRole.USER, nullable=False)
    farm_name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    avatar_initials: Mapped[str] = mapped_column(sa.String(5), nullable=True)
    
    # Track the admin user status explicitly
    status: Mapped[SubscriptionStatus] = mapped_column(sa.Enum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE)
    last_login: Mapped[Optional[datetime]] = mapped_column(sa.DateTime(timezone=True), nullable=True)

    # Relationships
    sensors: Mapped[List["Sensor"]] = relationship("Sensor", back_populates="user", cascade="all, delete-orphan")
    subscription: Mapped[Optional["Subscription"]] = relationship("Subscription", back_populates="user", uselist=False, cascade="all, delete-orphan")
    alerts: Mapped[List["Alert"]] = relationship("Alert", back_populates="user", cascade="all, delete-orphan")
