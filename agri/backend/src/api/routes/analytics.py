from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel
from typing import List

from src.db.session import get_db
from src.models.sensor import Sensor, Alert
from src.models.enums import SensorStatus

router = APIRouter()


class AnalyticsSummary(BaseModel):
    projected_yield: float
    projected_yield_change: float
    water_efficiency: float
    water_efficiency_change: float
    ndvi_index: float
    ndvi_change: float
    soil_health_score: float


class YieldDataPoint(BaseModel):
    month: str
    actual: float
    forecast: float


class AlertOut(BaseModel):
    id: str
    sensor_id: str
    sensor_name: str
    message: str
    severity: str
    timestamp: str


class ZonePerformance(BaseModel):
    zone_id: str
    zone_name: str
    value: float
    status: str


class DashboardSummary(BaseModel):
    active_sensors: int
    total_sensors: int
    alerts_count: int
    acres_monitored: float
    last_rainfall_mm: float
    next_irrigation_hours: int
    crop_health_score: float
    recent_alerts: List[AlertOut]


@router.get("/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(db: AsyncSession = Depends(get_db)):
    return AnalyticsSummary(
        projected_yield=1420.0,
        projected_yield_change=29.1,
        water_efficiency=87.4,
        water_efficiency_change=5.2,
        ndvi_index=0.73,
        ndvi_change=0.06,
        soil_health_score=82.1,
    )


@router.get("/yield-trend", response_model=List[YieldDataPoint])
async def get_yield_trend(period: str = "month", db: AsyncSession = Depends(get_db)):
    return [
        YieldDataPoint(month="Aug", actual=680,  forecast=660),
        YieldDataPoint(month="Sep", actual=730,  forecast=720),
        YieldDataPoint(month="Oct", actual=860,  forecast=810),
        YieldDataPoint(month="Nov", actual=800,  forecast=820),
        YieldDataPoint(month="Dec", actual=1020, forecast=960),
        YieldDataPoint(month="Jan", actual=1380, forecast=1100),
    ]


@router.get("/zone-performance", response_model=List[ZonePerformance])
async def get_zone_performance(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Sensor.zone, func.avg(Sensor.value), func.count(Sensor.id)).group_by(Sensor.zone)
    )
    rows = result.all()
    zones = []
    for row in rows:
        zone_name, avg_val, count = row
        avg = float(avg_val or 0)
        zones.append(ZonePerformance(
            zone_id=zone_name.lower().replace(" ", "_"),
            zone_name=zone_name,
            value=round(avg, 2),
            status="good" if avg > 40 else "warning",
        ))
    return zones


@router.get("/dashboard", response_model=DashboardSummary)
async def get_dashboard_summary(db: AsyncSession = Depends(get_db)):
    total_sensors = (await db.execute(select(func.count()).select_from(Sensor))).scalar_one() or 0
    active_sensors = (await db.execute(
        select(func.count()).select_from(Sensor).where(Sensor.status == SensorStatus.ONLINE)
    )).scalar_one() or 0

    alerts_count = (await db.execute(
        select(func.count()).select_from(Alert).where(Alert.is_resolved == False)
    )).scalar_one() or 0

    recent_alerts_rows = (await db.execute(
        select(Alert).where(Alert.is_resolved == False).order_by(Alert.created_at.desc()).limit(5)
    )).scalars().all()

    alerts = []
    for alert in recent_alerts_rows:
        sensor = (await db.execute(select(Sensor).where(Sensor.id == alert.sensor_id))).scalars().first()
        sensor_name = sensor.name if sensor else "Unknown"
        alerts.append(AlertOut(
            id=str(alert.id),
            sensor_id=str(alert.sensor_id),
            sensor_name=sensor_name,
            message=alert.message,
            severity=alert.severity.value,
            timestamp=alert.created_at.isoformat() if alert.created_at else "",
        ))

    return DashboardSummary(
        active_sensors=active_sensors,
        total_sensors=total_sensors,
        alerts_count=alerts_count,
        acres_monitored=1200.5,
        last_rainfall_mm=15.4,
        next_irrigation_hours=12,
        crop_health_score=88.5,
        recent_alerts=alerts,
    )
