from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any
from datetime import datetime, timezone

from src.db.session import get_db
from src.models.user import User
from src.models.sensor import Sensor
from src.models.billing import Subscription, BillingPlan, Invoice
from src.models.enums import UserRole, SubscriptionStatus, BillingCycle
from src.core.deps import get_current_admin
from src.core.security import hash_password, create_access_token, verify_password

router = APIRouter()


# ── Schemas ──────────────────────────────────────────────────────────────

class AdminAuthToken(BaseModel):
    access_token: str
    token_type: str
    user: dict

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class EnhancedPlatformStats(BaseModel):
    total_users: int
    active_users: int
    suspended_users: int
    total_sensors: int
    avg_sensors_per_user: float
    active_subscriptions: int
    total_revenue: float
    mrr: float
    mrr_change: float
    churn_rate: float

class RevenueDataPoint(BaseModel):
    month: str
    amount: float
    new_customers: int

class ActivityLogEntry(BaseModel):
    id: str
    user_name: str
    action: str
    timestamp: datetime

class PlanDistribution(BaseModel):
    plan_name: str
    user_count: int
    revenue: float
    sensor_limit: int
    max_users: int

class AdminUserRow(BaseModel):
    id: str
    name: str
    email: str
    farm_name: str
    role: str
    status: str
    plan_name: Optional[str]
    billing_cycle: Optional[str]
    sensor_count: int
    mrr: float
    last_login: Optional[str]
    created_at: str

class PaginatedAdminUsers(BaseModel):
    items: List[AdminUserRow]
    total: int
    page: int
    size: int

class AdminUserCreateRequest(BaseModel):
    name: str
    email: EmailStr
    farm_name: str
    role: str = "user"
    password: str

class AdminUserUpdateRequest(BaseModel):
    name: Optional[str] = None
    farm_name: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None


# ── Auth ─────────────────────────────────────────────────────────────────

@router.post("/login", response_model=AdminAuthToken)
async def admin_login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    user = (await db.execute(select(User).where(User.email == data.email))).scalars().first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    user.last_login = datetime.now(timezone.utc)
    await db.commit()
    access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
    return AdminAuthToken(
        access_token=access_token, token_type="bearer",
        user={"id": user.id, "name": user.name, "email": user.email, "role": user.role.value},
    )


# ── Platform Stats ────────────────────────────────────────────────────────

@router.get("/stats", response_model=EnhancedPlatformStats)
async def get_admin_stats(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar_one()
    active_users = (await db.execute(
        select(func.count()).select_from(User).where(User.status == SubscriptionStatus.ACTIVE)
    )).scalar_one()
    suspended_users = (await db.execute(
        select(func.count()).select_from(User).where(User.status == SubscriptionStatus.SUSPENDED)
    )).scalar_one()
    total_sensors = (await db.execute(select(func.count()).select_from(Sensor))).scalar_one()
    active_subs = (await db.execute(
        select(func.count()).select_from(Subscription).where(Subscription.status == SubscriptionStatus.ACTIVE)
    )).scalar_one()
    mrr_res = (await db.execute(
        select(func.sum(Subscription.amount_paid)).select_from(Subscription)
        .where(Subscription.status == SubscriptionStatus.ACTIVE)
    )).scalar_one()
    mrr = float(mrr_res or 0.0)
    total_revenue = (await db.execute(select(func.sum(Invoice.amount)).select_from(Invoice))).scalar_one()

    return EnhancedPlatformStats(
        total_users=total_users,
        active_users=active_users,
        suspended_users=suspended_users,
        total_sensors=total_sensors,
        avg_sensors_per_user=round(total_sensors / max(total_users, 1), 1),
        active_subscriptions=active_subs,
        total_revenue=float(total_revenue or 0.0),
        mrr=mrr,
        mrr_change=18.4,
        churn_rate=2.1,
    )


# ── Plan Distribution ─────────────────────────────────────────────────────

@router.get("/plan-distribution", response_model=List[PlanDistribution])
async def get_plan_distribution(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    plans = (await db.execute(select(BillingPlan).order_by(BillingPlan.price_monthly))).scalars().all()
    result = []
    total_active = (await db.execute(
        select(func.count()).select_from(Subscription).where(Subscription.status == SubscriptionStatus.ACTIVE)
    )).scalar_one() or 1

    for plan in plans:
        count = (await db.execute(
            select(func.count()).select_from(Subscription)
            .where(Subscription.plan_id == plan.id, Subscription.status == SubscriptionStatus.ACTIVE)
        )).scalar_one()
        revenue = count * plan.price_monthly
        result.append(PlanDistribution(
            plan_name=plan.name,
            user_count=count,
            revenue=revenue,
            sensor_limit=plan.sensor_limit,
            max_users=total_active,
        ))
    return result


# ── Revenue Analytics ─────────────────────────────────────────────────────

@router.get("/revenue", response_model=List[RevenueDataPoint])
async def get_admin_revenue(months: int = 12, _: User = Depends(get_current_admin)):
    data = [
        RevenueDataPoint(month="Jan", amount=2800,  new_customers=2),
        RevenueDataPoint(month="Feb", amount=3100,  new_customers=3),
        RevenueDataPoint(month="Mar", amount=3600,  new_customers=3),
        RevenueDataPoint(month="Apr", amount=4200,  new_customers=4),
        RevenueDataPoint(month="May", amount=4500,  new_customers=3),
        RevenueDataPoint(month="Jun", amount=5100,  new_customers=5),
        RevenueDataPoint(month="Jul", amount=4800,  new_customers=3),
        RevenueDataPoint(month="Aug", amount=5400,  new_customers=6),
        RevenueDataPoint(month="Sep", amount=6200,  new_customers=6),
        RevenueDataPoint(month="Oct", amount=6000,  new_customers=3),
        RevenueDataPoint(month="Nov", amount=7200,  new_customers=5),
        RevenueDataPoint(month="Dec", amount=7840,  new_customers=8),
    ]
    return data[:months]


# ── Activity Log ──────────────────────────────────────────────────────────

@router.get("/activity", response_model=List[ActivityLogEntry])
async def get_admin_activity(limit: int = 20, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    result = await db.execute(
        select(User).order_by(User.last_login.desc().nullslast()).limit(limit)
    )
    users = result.scalars().all()
    return [
        ActivityLogEntry(id=u.id, user_name=u.name, action="Logged in", timestamp=u.last_login)
        for u in users if u.last_login
    ]


# ── Users CRUD ────────────────────────────────────────────────────────────

@router.get("/users", response_model=PaginatedAdminUsers)
async def list_admin_users(
    search: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    query = select(User)
    if search:
        term = f"%{search.lower()}%"
        query = query.where(or_(
            func.lower(User.name).like(term),
            func.lower(User.email).like(term),
            func.lower(User.farm_name).like(term),
        ))
    if status_filter:
        query = query.where(User.status == status_filter)

    total = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    users = (await db.execute(query.order_by(User.created_at.desc()).offset((page - 1) * size).limit(size))).scalars().all()

    items = []
    for u in users:
        sub = (await db.execute(select(Subscription).where(Subscription.user_id == u.id))).scalars().first()
        plan = None
        if sub:
            plan = (await db.execute(select(BillingPlan).where(BillingPlan.id == sub.plan_id))).scalars().first()
        sensor_count = (await db.execute(
            select(func.count()).select_from(Sensor).where(Sensor.user_id == u.id)
        )).scalar_one()
        items.append(AdminUserRow(
            id=u.id, name=u.name, email=u.email, farm_name=u.farm_name,
            role=u.role.value, status=u.status.value,
            plan_name=plan.name if plan else None,
            billing_cycle=sub.billing_cycle.value if sub else None,
            sensor_count=sensor_count,
            mrr=sub.amount_paid if sub else 0.0,
            last_login=u.last_login.isoformat() if u.last_login else None,
            created_at=u.created_at.isoformat(),
        ))
    return PaginatedAdminUsers(items=items, total=total, page=page, size=size)


@router.post("/users", status_code=201)
async def create_user(data: AdminUserCreateRequest, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    existing = (await db.execute(select(User).where(User.email == data.email))).scalars().first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    role = UserRole.ADMIN if data.role == "admin" else UserRole.USER
    initials = "".join(w[0].upper() for w in data.name.split()[:2])
    user = User(name=data.name, email=data.email, farm_name=data.farm_name,
                hashed_password=hash_password(data.password), role=role, avatar_initials=initials)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "name": user.name, "email": user.email}


@router.get("/users/{user_id}")
async def get_user_by_id(user_id: str, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    user = (await db.execute(select(User).where(User.id == user_id))).scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "name": user.name, "email": user.email, "farm_name": user.farm_name,
            "role": user.role.value, "status": user.status.value,
            "last_login": user.last_login.isoformat() if user.last_login else None,
            "created_at": user.created_at.isoformat()}


@router.patch("/users/{user_id}")
async def update_user(user_id: str, data: AdminUserUpdateRequest, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    user = (await db.execute(select(User).where(User.id == user_id))).scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if data.name is not None: user.name = data.name
    if data.farm_name is not None: user.farm_name = data.farm_name
    if data.role is not None: user.role = UserRole.ADMIN if data.role == "admin" else UserRole.USER
    if data.status is not None: user.status = SubscriptionStatus(data.status)
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "name": user.name, "email": user.email}


@router.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: str, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_admin)):
    user = (await db.execute(select(User).where(User.id == user_id))).scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db.delete(user)
    await db.commit()
