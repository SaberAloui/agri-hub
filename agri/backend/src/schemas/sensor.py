from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from datetime import datetime
from src.models.enums import SensorType, SensorStatus

class SensorBase(BaseModel):
    name: str = Field(..., max_length=255)
    type: SensorType
    location: str = Field(..., max_length=255)
    zone: str = Field(..., max_length=255)
    value: float = 0.0
    unit: str = Field(..., max_length=50)

class SensorCreate(SensorBase):
    user_id: str

class SensorUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    zone: Optional[str] = None
    status: Optional[SensorStatus] = None

class SensorOut(SensorBase):
    id: str
    user_id: str
    status: SensorStatus
    battery: int
    signal_strength: int
    last_updated: datetime
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class SensorStats(BaseModel):
    active_count: int
    warning_count: int
    offline_count: int
    total_data_points: int
    gateway_health: float
    avg_battery: float

class PaginatedSensors(BaseModel):
    items: List[SensorOut]
    total: int
    page: int
    size: int
