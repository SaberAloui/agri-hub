import json
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

from src.db.session import get_db
from src.models.billing import BillingPlan, Subscription, Invoice
from src.models.sensor import Sensor
from src.models.user import User
from src.core.deps import get_current_user

router = APIRouter()


class BillingPlanOut(BaseModel):
    id: str
    name: str
    price_monthly: float
    price_yearly: float
    features: List[str]
    sensor_limit: int
    is_popular: bool
    model_config = ConfigDict(from_attributes=True)


class InvoiceOut(BaseModel):
    id: str
    amount: float
    status: str
    billing_date: datetime


class SubscriptionOut(BaseModel):
    plan_id: str
    plan_name: str
    status: str
    billing_cycle: str
    next_billing_date: datetime
    amount: float
    sensors_used: int
    sensors_limit: int
    invoices: List[InvoiceOut] = []


@router.get("/plans", response_model=List[BillingPlanOut])
async def get_billing_plans(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BillingPlan).order_by(BillingPlan.price_monthly))
    plans = result.scalars().all()
    return [
        BillingPlanOut(
            id=p.id,
            name=p.name,
            price_monthly=p.price_monthly,
            price_yearly=p.price_yearly,
            features=json.loads(p.features_json) if p.features_json else [],
            sensor_limit=p.sensor_limit,
            is_popular=p.is_popular,
        )
        for p in plans
    ]


@router.get("/subscription", response_model=Optional[SubscriptionOut])
async def get_current_subscription(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subscription = (await db.execute(
        select(Subscription).where(Subscription.user_id == current_user.id)
    )).scalars().first()

    if not subscription:
        return None

    plan = (await db.execute(
        select(BillingPlan).where(BillingPlan.id == subscription.plan_id)
    )).scalars().first()

    if not plan:
        return None

    sensors_used = (await db.execute(
        select(func.count()).select_from(Sensor).where(Sensor.user_id == current_user.id)
    )).scalar_one() or 0

    invoices = (await db.execute(
        select(Invoice)
        .where(Invoice.subscription_id == subscription.id)
        .order_by(Invoice.billing_date.desc())
        .limit(10)
    )).scalars().all()

    return SubscriptionOut(
        plan_id=plan.id,
        plan_name=plan.name,
        status=subscription.status.value,
        billing_cycle=subscription.billing_cycle.value,
        next_billing_date=subscription.next_billing_date,
        amount=subscription.amount_paid,
        sensors_used=sensors_used,
        sensors_limit=plan.sensor_limit,
        invoices=[
            InvoiceOut(id=inv.id, amount=inv.amount, status=inv.status.value, billing_date=inv.billing_date)
            for inv in invoices
        ],
    )
