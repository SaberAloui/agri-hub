from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel
from typing import Optional, Any

from src.db.session import get_db
from src.schemas.sensor import SensorOut, SensorStats, PaginatedSensors
from src.models.sensor import Sensor
from src.models.user import User
from src.models.enums import SensorType, SensorStatus
from src.core.deps import get_current_user

router = APIRouter()


class SensorCreateRequest(BaseModel):
    name: str
    type: SensorType
    location: str
    zone: str
    value: float = 0.0
    unit: str
    battery: int = 100
    signal_strength: int = 100
    status: SensorStatus = SensorStatus.ONLINE


class SensorUpdateRequest(BaseModel):
    name: Optional[str] = None
    type: Optional[SensorType] = None
    location: Optional[str] = None
    zone: Optional[str] = None
    value: Optional[float] = None
    unit: Optional[str] = None
    status: Optional[SensorStatus] = None
    battery: Optional[int] = None
    signal_strength: Optional[int] = None


@router.get("", response_model=PaginatedSensors)
async def get_sensors(
    location: Optional[str] = None,
    type: Optional[SensorType] = None,
    status: Optional[SensorStatus] = None,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> Any:
    query = select(Sensor)
    if location:
        query = query.where(Sensor.location == location)
    if type:
        query = query.where(Sensor.type == type)
    if status:
        query = query.where(Sensor.status == status)

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar_one()

    query = query.offset((page - 1) * size).limit(size)
    sensors = (await db.execute(query)).scalars().all()

    return PaginatedSensors(items=sensors, total=total, page=page, size=size)


@router.get("/stats", response_model=SensorStats)
async def get_sensor_stats(db: AsyncSession = Depends(get_db)) -> Any:
    active_count = (await db.execute(
        select(func.count()).select_from(Sensor).where(Sensor.status == SensorStatus.ONLINE)
    )).scalar_one() or 0

    warning_count = (await db.execute(
        select(func.count()).select_from(Sensor).where(Sensor.status == SensorStatus.WARNING)
    )).scalar_one() or 0

    offline_count = (await db.execute(
        select(func.count()).select_from(Sensor).where(Sensor.status == SensorStatus.OFFLINE)
    )).scalar_one() or 0

    total_sensors = active_count + warning_count + offline_count
    avg_battery_res = await db.execute(select(func.avg(Sensor.battery)).select_from(Sensor))
    avg_battery = float(avg_battery_res.scalar_one() or 0.0)

    return SensorStats(
        active_count=active_count,
        warning_count=warning_count,
        offline_count=offline_count,
        total_data_points=total_sensors * 4800,
        gateway_health=99.9 if offline_count == 0 else round(100.0 - (offline_count / max(total_sensors, 1)) * 10, 1),
        avg_battery=round(avg_battery, 1),
    )


@router.post("", response_model=SensorOut, status_code=201)
async def create_sensor(
    data: SensorCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    sensor = Sensor(
        user_id=current_user.id,
        name=data.name,
        type=data.type,
        location=data.location,
        zone=data.zone,
        value=data.value,
        unit=data.unit,
        battery=data.battery,
        signal_strength=data.signal_strength,
        status=data.status,
    )
    db.add(sensor)
    await db.commit()
    await db.refresh(sensor)
    return sensor


@router.get("/{sensor_id}", response_model=SensorOut)
async def get_sensor_by_id(sensor_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    sensor = (await db.execute(select(Sensor).where(Sensor.id == sensor_id))).scalars().first()
    if not sensor:
        raise HTTPException(status_code=404, detail="Sensor not found")
    return sensor


@router.patch("/{sensor_id}", response_model=SensorOut)
async def update_sensor(
    sensor_id: str,
    data: SensorUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    sensor = (await db.execute(
        select(Sensor).where(Sensor.id == sensor_id, Sensor.user_id == current_user.id)
    )).scalars().first()
    if not sensor:
        raise HTTPException(status_code=404, detail="Sensor not found")

    if data.name is not None: sensor.name = data.name
    if data.type is not None: sensor.type = data.type
    if data.location is not None: sensor.location = data.location
    if data.zone is not None: sensor.zone = data.zone
    if data.value is not None: sensor.value = data.value
    if data.unit is not None: sensor.unit = data.unit
    if data.status is not None: sensor.status = data.status
    if data.battery is not None: sensor.battery = data.battery
    if data.signal_strength is not None: sensor.signal_strength = data.signal_strength

    await db.commit()
    await db.refresh(sensor)
    return sensor


@router.delete("/{sensor_id}", status_code=204)
async def delete_sensor(
    sensor_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    sensor = (await db.execute(
        select(Sensor).where(Sensor.id == sensor_id, Sensor.user_id == current_user.id)
    )).scalars().first()
    if not sensor:
        raise HTTPException(status_code=404, detail="Sensor not found")
    await db.delete(sensor)
    await db.commit()
