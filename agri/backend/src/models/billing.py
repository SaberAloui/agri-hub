import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional, List
from datetime import datetime
import uuid

from src.db.base_class import Base, TimestampMixin, generate_uuid, utc_now
from src.models.enums import SubscriptionStatus, BillingCycle, InvoiceStatus

class BillingPlan(Base, TimestampMixin):
    __tablename__ = "billing_plans"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    name: Mapped[str] = mapped_column(sa.String(255), nullable=False, unique=True)
    price_monthly: Mapped[float] = mapped_column(sa.Float, nullable=False)
    price_yearly: Mapped[float] = mapped_column(sa.Float, nullable=False)
    sensor_limit: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    is_popular: Mapped[bool] = mapped_column(sa.Boolean, default=False)
    
    # Store features as a JSON-encoded array or comma-separated string
    features_json: Mapped[str] = mapped_column(sa.Text, nullable=False, server_default="[]")

    # Relationships
    subscriptions: Mapped[List["Subscription"]] = relationship("Subscription", back_populates="plan")

class Subscription(Base, TimestampMixin):
    __tablename__ = "subscriptions"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id"), index=True, nullable=False, unique=True)
    plan_id: Mapped[str] = mapped_column(sa.ForeignKey("billing_plans.id"), index=True, nullable=False)
    
    status: Mapped[SubscriptionStatus] = mapped_column(sa.Enum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE)
    billing_cycle: Mapped[BillingCycle] = mapped_column(sa.Enum(BillingCycle), default=BillingCycle.MONTHLY)
    next_billing_date: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), nullable=False)
    amount_paid: Mapped[float] = mapped_column(sa.Float, default=0.0)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="subscription")
    plan: Mapped["BillingPlan"] = relationship("BillingPlan", back_populates="subscriptions")
    invoices: Mapped[List["Invoice"]] = relationship("Invoice", back_populates="subscription", cascade="all, delete-orphan")

class Invoice(Base, TimestampMixin):
    __tablename__ = "invoices"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    subscription_id: Mapped[str] = mapped_column(sa.ForeignKey("subscriptions.id"), index=True, nullable=False)
    amount: Mapped[float] = mapped_column(sa.Float, nullable=False)
    status: Mapped[InvoiceStatus] = mapped_column(sa.Enum(InvoiceStatus), default=InvoiceStatus.PENDING, nullable=False)
    billing_date: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), default=utc_now)
    
    # Relationships
    subscription: Mapped["Subscription"] = relationship("Subscription", back_populates="invoices")
