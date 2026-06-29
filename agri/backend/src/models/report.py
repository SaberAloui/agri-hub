import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime

from src.db.base_class import Base, TimestampMixin, generate_uuid, utc_now
from src.models.enums import ReportType, ReportStatus


class Report(Base, TimestampMixin):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    type: Mapped[ReportType] = mapped_column(sa.Enum(ReportType), nullable=False)
    status: Mapped[ReportStatus] = mapped_column(sa.Enum(ReportStatus), default=ReportStatus.READY)
    size_mb: Mapped[float] = mapped_column(sa.Float, default=0.0)
    file_format: Mapped[str] = mapped_column(sa.String(10), default="PDF")
    generated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), default=utc_now)

    user: Mapped["User"] = relationship("User")
