import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional
from datetime import datetime

from src.db.base_class import Base, TimestampMixin, generate_uuid, utc_now
from src.models.enums import SensorType, SensorStatus, AlertSeverity

class Sensor(Base, TimestampMixin):
    __tablename__ = "sensors"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    type: Mapped[SensorType] = mapped_column(sa.Enum(SensorType), nullable=False)
    location: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    zone: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    value: Mapped[float] = mapped_column(sa.Float, default=0.0)
    unit: Mapped[str] = mapped_column(sa.String(50), nullable=False)
    status: Mapped[SensorStatus] = mapped_column(sa.Enum(SensorStatus), default=SensorStatus.ONLINE)
    battery: Mapped[int] = mapped_column(sa.Integer, default=100)
    last_updated: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    signal_strength: Mapped[int] = mapped_column(sa.Integer, default=100)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="sensors")
    alerts: Mapped[list["Alert"]] = relationship("Alert", back_populates="sensor", cascade="all, delete-orphan")

class Alert(Base, TimestampMixin):
    __tablename__ = "alerts"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    sensor_id: Mapped[str] = mapped_column(sa.ForeignKey("sensors.id"), index=True, nullable=False)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id"), index=True, nullable=False)
    message: Mapped[str] = mapped_column(sa.String(500), nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(sa.Enum(AlertSeverity), default=AlertSeverity.LOW, nullable=False)
    is_resolved: Mapped[bool] = mapped_column(sa.Boolean, default=False)
    
    # Relationships
    sensor: Mapped["Sensor"] = relationship("Sensor", back_populates="alerts")
    user: Mapped["User"] = relationship("User", back_populates="alerts")
