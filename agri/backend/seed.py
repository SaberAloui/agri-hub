import asyncio
import json
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.db.session import engine, AsyncSessionLocal
from src.db.base_class import Base
from src.models.user import User
from src.models.sensor import Sensor, Alert
from src.models.billing import BillingPlan, Subscription, Invoice
from src.models.report import Report
from src.models.enums import (
    UserRole, SubscriptionStatus, SensorType, SensorStatus,
    AlertSeverity, BillingCycle, InvoiceStatus, ReportType, ReportStatus,
)
from src.core.security import hash_password


async def seed_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # ── Billing Plans ──────────────────────────────────────────────────────
        starter_plan = await _ensure_plan(db, "Starter", 29.0, 290.0, 10, False,
            ["Up to 10 sensors", "Basic analytics", "Email alerts", "7-day data history"])
        pro_plan = await _ensure_plan(db, "Pro", 99.0, 990.0, 50, True,
            ["Up to 50 sensors", "Advanced analytics", "SMS & email alerts", "90-day data history", "API access"])
        enterprise_plan = await _ensure_plan(db, "Enterprise", 299.0, 2990.0, 500, False,
            ["Unlimited sensors", "Full analytics suite", "Priority support", "1-year data history", "API access", "Custom integrations"])

        # ── Demo User ──────────────────────────────────────────────────────────
        user = await _get_or_create_user(db, "Demo Farmer", "demo@agrihub.com", "password123",
                                          UserRole.ADMIN, "Green Acres Farm", "DF")

        # ── Subscription ───────────────────────────────────────────────────────
        await _ensure_subscription(db, user, pro_plan)

        # ── Sensors ────────────────────────────────────────────────────────────
        sensors = await _ensure_sensors(db, user.id)

        # ── Alerts ─────────────────────────────────────────────────────────────
        await _ensure_alerts(db, user.id, sensors)

        # ── Reports ────────────────────────────────────────────────────────────
        await _ensure_reports(db, user.id)

        print("Database seeding completed.")


async def _ensure_plan(db: AsyncSession, name: str, monthly: float, yearly: float,
                        limit: int, popular: bool, features: list) -> BillingPlan:
    existing = (await db.execute(select(BillingPlan).where(BillingPlan.name == name))).scalars().first()
    if existing:
        return existing
    plan = BillingPlan(
        name=name,
        price_monthly=monthly,
        price_yearly=yearly,
        sensor_limit=limit,
        is_popular=popular,
        features_json=json.dumps(features),
    )
    db.add(plan)
    await db.commit()
    await db.refresh(plan)
    print(f"Created plan: {name}")
    return plan


async def _get_or_create_user(db: AsyncSession, name: str, email: str, password: str,
                               role: UserRole, farm_name: str, initials: str) -> User:
    existing = (await db.execute(select(User).where(User.email == email))).scalars().first()
    if existing:
        return existing
    user = User(
        name=name,
        email=email,
        hashed_password=hash_password(password),
        role=role,
        farm_name=farm_name,
        avatar_initials=initials,
        status=SubscriptionStatus.ACTIVE,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    print(f"Created user: {email}")
    return user


async def _ensure_subscription(db: AsyncSession, user: User, plan: BillingPlan) -> Subscription:
    existing = (await db.execute(select(Subscription).where(Subscription.user_id == user.id))).scalars().first()
    if existing:
        return existing

    now = datetime.now(timezone.utc)
    sub = Subscription(
        user_id=user.id,
        plan_id=plan.id,
        status=SubscriptionStatus.ACTIVE,
        billing_cycle=BillingCycle.MONTHLY,
        next_billing_date=now + timedelta(days=30),
        amount_paid=plan.price_monthly,
    )
    db.add(sub)
    await db.flush()

    for i in range(3):
        billing_date = now - timedelta(days=30 * i)
        inv = Invoice(
            subscription_id=sub.id,
            amount=plan.price_monthly,
            status=InvoiceStatus.PAID,
            billing_date=billing_date,
        )
        db.add(inv)

    await db.commit()
    await db.refresh(sub)
    print(f"Created subscription + 3 invoices for user: {user.email}")
    return sub


async def _ensure_sensors(db: AsyncSession, user_id: str) -> list:
    existing = (await db.execute(select(Sensor).where(Sensor.user_id == user_id))).scalars().all()
    if existing:
        return list(existing)

    sensors_data = [
        dict(name="Alpha Field Moisture", type=SensorType.SOIL_MOISTURE, location="North Field",
             zone="Zone A", value=42.5, unit="%", status=SensorStatus.ONLINE, battery=88, signal_strength=95),
        dict(name="Beta Field Temp", type=SensorType.AIR_TEMPERATURE, location="North Field",
             zone="Zone A", value=24.2, unit="°C", status=SensorStatus.ONLINE, battery=92, signal_strength=80),
        dict(name="Gamma Nitrogen", type=SensorType.NITROGEN_FLUX, location="South Field",
             zone="Zone B", value=12.1, unit="ppm", status=SensorStatus.WARNING, battery=15, signal_strength=40),
        dict(name="Delta Humidity", type=SensorType.HUMIDITY, location="East Field",
             zone="Zone C", value=68.0, unit="%", status=SensorStatus.OFFLINE, battery=0, signal_strength=0),
        dict(name="Epsilon Leaf Wetness", type=SensorType.LEAF_WETNESS, location="West Field",
             zone="Zone D", value=0.85, unit="index", status=SensorStatus.ONLINE, battery=76, signal_strength=88),
        dict(name="Zeta Soil Moisture 2", type=SensorType.SOIL_MOISTURE, location="South Field",
             zone="Zone B", value=38.0, unit="%", status=SensorStatus.ONLINE, battery=64, signal_strength=72),
    ]

    sensors = []
    for d in sensors_data:
        s = Sensor(user_id=user_id, **d)
        db.add(s)
        sensors.append(s)

    await db.commit()
    for s in sensors:
        await db.refresh(s)
    print(f"Created {len(sensors)} sensors.")
    return sensors


async def _ensure_alerts(db: AsyncSession, user_id: str, sensors: list):
    existing = (await db.execute(select(Alert).where(Alert.user_id == user_id))).scalars().all()
    if existing:
        return

    alerts_data = [
        dict(sensor=sensors[2], message="Low Battery Level Detected (15%)", severity=AlertSeverity.MEDIUM),
        dict(sensor=sensors[3], message="Sensor Offline - No Signal", severity=AlertSeverity.CRITICAL),
        dict(sensor=sensors[5], message="Soil Moisture Below Threshold", severity=AlertSeverity.HIGH),
    ]

    for d in alerts_data:
        a = Alert(
            sensor_id=d["sensor"].id,
            user_id=user_id,
            message=d["message"],
            severity=d["severity"],
            is_resolved=False,
        )
        db.add(a)

    await db.commit()
    print(f"Created {len(alerts_data)} alerts.")


async def _ensure_reports(db: AsyncSession, user_id: str):
    existing = (await db.execute(select(Report).where(Report.user_id == user_id))).scalars().all()
    if existing:
        return

    now = datetime.now(timezone.utc)
    reports_data = [
        dict(name="Monthly Water Usage - October", type=ReportType.IRRIGATION, size_mb=1.2, file_format="PDF",
             status=ReportStatus.READY, generated_at=now - timedelta(days=5)),
        dict(name="Crop Health Summary Q4", type=ReportType.YIELD, size_mb=2.8, file_format="PDF",
             status=ReportStatus.READY, generated_at=now - timedelta(days=12)),
        dict(name="Soil Analysis Report", type=ReportType.SOIL, size_mb=3.4, file_format="PDF",
             status=ReportStatus.READY, generated_at=now - timedelta(days=20)),
        dict(name="Pest Activity Log - November", type=ReportType.PEST, size_mb=0.9, file_format="PDF",
             status=ReportStatus.READY, generated_at=now - timedelta(days=2)),
    ]

    for d in reports_data:
        r = Report(user_id=user_id, **d)
        db.add(r)

    await db.commit()
    print(f"Created {len(reports_data)} reports.")


if __name__ == "__main__":
    asyncio.run(seed_db())
