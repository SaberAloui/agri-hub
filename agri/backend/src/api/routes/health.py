from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class HealthStatus(BaseModel):
    status: str

@router.get("/healthz", response_model=HealthStatus)
async def health_check():
    '''
    Returns server health status
    '''
    return HealthStatus(status="healthy")
