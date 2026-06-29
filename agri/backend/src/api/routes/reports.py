from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List
from datetime import datetime, timezone
import random

from src.db.session import get_db
from src.models.report import Report
from src.models.user import User
from src.models.enums import ReportType, ReportStatus
from src.core.deps import get_current_user

router = APIRouter()


class ReportOut(BaseModel):
    id: str
    name: str
    type: str
    generated_at: datetime
    size_mb: float
    file_format: str
    status: str


class ReportTemplate(BaseModel):
    id: str
    name: str
    description: str
    type: str
    estimated_time_minutes: int


class ReportGenerateRequest(BaseModel):
    template_id: str
    name: str
    type: str


TEMPLATES = [
    ReportTemplate(id="tpl-1", name="Monthly Water Usage", description="Complete water irrigation usage for the month", type="IRRIGATION", estimated_time_minutes=2),
    ReportTemplate(id="tpl-2", name="Crop Health Summary", description="NDVI and health index per zone", type="YIELD", estimated_time_minutes=3),
    ReportTemplate(id="tpl-3", name="Soil Analysis", description="Soil nutrient levels and depletion rates", type="SOIL", estimated_time_minutes=4),
    ReportTemplate(id="tpl-4", name="Pest Activity Log", description="Detected pest activity and sensor alerts", type="PEST", estimated_time_minutes=2),
]

TYPE_MAP = {
    "IRRIGATION": ReportType.IRRIGATION,
    "YIELD": ReportType.YIELD,
    "SOIL": ReportType.SOIL,
    "PEST": ReportType.PEST,
}


@router.get("", response_model=List[ReportOut])
async def get_reports(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Report)
        .where(Report.user_id == current_user.id)
        .order_by(Report.generated_at.desc())
    )
    return [
        ReportOut(id=r.id, name=r.name, type=r.type.value, generated_at=r.generated_at,
                  size_mb=r.size_mb, file_format=r.file_format, status=r.status.value)
        for r in result.scalars().all()
    ]


@router.get("/templates", response_model=List[ReportTemplate])
async def get_report_templates():
    return TEMPLATES


@router.post("", response_model=ReportOut, status_code=201)
async def generate_report(
    data: ReportGenerateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report_type = TYPE_MAP.get(data.type.upper(), ReportType.YIELD)
    report = Report(
        user_id=current_user.id,
        name=data.name,
        type=report_type,
        status=ReportStatus.READY,
        size_mb=round(random.uniform(0.4, 3.8), 1),
        file_format="PDF",
        generated_at=datetime.now(timezone.utc),
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return ReportOut(
        id=report.id, name=report.name, type=report.type.value,
        generated_at=report.generated_at, size_mb=report.size_mb,
        file_format=report.file_format, status=report.status.value,
    )
