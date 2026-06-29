import asyncio
import json
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.db.session import AsyncSessionLocal
from src.models.user import User
from src.models.sensor import Sensor, Alert
from src.models.billing import BillingPlan, Subscription, Invoice
from src.models.report import Report
from src.models.enums import (
    UserRole, SubscriptionStatus, SensorType, SensorStatus,
    AlertSeverity, BillingCycle, InvoiceStatus, ReportType, ReportStatus,
)
from src.core.security import hash_password

# ── Fixed IDs ──────────────────────────────────────────────────────────────────

# Users
TEST_USER_ID  = "aa000001-0000-4000-8000-000000000000"  # esp32@agrihub.com
ADMIN_USER_ID = "cc000001-0000-4000-8000-000000000000"  # admin@agrihub.com

# ESP32 user sensors (hardcoded in mqtt_sensor.ino)
TEMP_SENSOR_ID_1    = "bb000001-0000-4000-8000-000000000001"  # Field Temp     – Zone A
HUMIDITY_SENSOR_ID  = "bb000001-0000-4000-8000-000000000002"  # Field Humidity – Zone A
SOIL_SENSOR_ID_1    = "bb000001-0000-4000-8000-000000000003"  # Soil Moisture  – Zone A
SOIL_SENSOR_ID_2    = "bb000001-0000-4000-8000-000000000004"  # Soil Moisture  – Zone B
NITROGEN_SENSOR_ID  = "bb000001-0000-4000-8000-000000000005"  # Nitrogen Flux  – Zone B
LEAF_SENSOR_ID      = "bb000001-0000-4000-8000-000000000006"  # Leaf Wetness   – Zone C
TEMP_SENSOR_ID_2    = "bb000001-0000-4000-8000-000000000007"  # Greenhouse Temp – Zone D

# Admin user sensors
ADMIN_TEMP_ID    = "dd000001-0000-4000-8000-000000000001"  # Air Temp       – Block 1
ADMIN_HUM_ID     = "dd000001-0000-4000-8000-000000000002"  # Humidity       – Block 1
ADMIN_SOIL_ID    = "dd000001-0000-4000-8000-000000000003"  # Soil Moisture  – Block 2 (OFFLINE)
ADMIN_NITRO_ID   = "dd000001-0000-4000-8000-000000000004"  # Nitrogen       – Block 2 (WARNING)
ADMIN_LEAF_ID    = "dd000001-0000-4000-8000-000000000005"  # Leaf Wetness   – Block 3


# ── Entry point ────────────────────────────────────────────────────────────────

async def seed_test():
    async with AsyncSessionLocal() as db:
        now = datetime.now(timezone.utc)

        # Billing plans (shared)
        starter, pro, enterprise = await _ensure_plans(db)

        # ── ESP32 test user ───────────────────────────────────────────────────
        esp_user = await _get_or_create_user(
            db, TEST_USER_ID,
            name="ESP32 Test Farmer", email="esp32@agrihub.com", password="esp32test",
            role=UserRole.USER, farm="IoT Test Farm", initials="ET",
        )
        esp_sensors = await _ensure_esp32_sensors(db, esp_user.id)
        await _ensure_subscription(db, esp_user, starter, now)
        await _ensure_esp32_alerts(db, esp_user.id, esp_sensors, now)
        await _ensure_esp32_reports(db, esp_user.id, now)

        # ── Admin user ────────────────────────────────────────────────────────
        admin_user = await _get_or_create_user(
            db, ADMIN_USER_ID,
            name="Admin Manager", email="admin@agrihub.com", password="admin123",
            role=UserRole.ADMIN, farm="AgriHub Central Farm", initials="AM",
        )
        admin_sensors = await _ensure_admin_sensors(db, admin_user.id)
        await _ensure_subscription(db, admin_user, enterprise, now)
        await _ensure_admin_alerts(db, admin_user.id, admin_sensors, now)
        await _ensure_admin_reports(db, admin_user.id, now)

    print("\n========================================")
    print(" Seed complete — accounts")
    print("========================================")
    print("  esp32@agrihub.com   /  esp32test   (USER)")
    print("  admin@agrihub.com   /  admin123    (ADMIN)")
    print("========================================\n")


# ── Billing plans ──────────────────────────────────────────────────────────────

async def _ensure_plans(db):
    async def _plan(name, monthly, yearly, limit, popular, features):
        existing = (await db.execute(select(BillingPlan).where(BillingPlan.name == name))).scalars().first()
        if existing:
            return existing
        p = BillingPlan(
            name=name, price_monthly=monthly, price_yearly=yearly,
            sensor_limit=limit, is_popular=popular, features_json=json.dumps(features),
        )
        db.add(p)
        await db.commit()
        await db.refresh(p)
        print(f"Created plan: {name}")
        return p

    starter    = await _plan("Starter",    29,  290,   10, False,
        ["Up to 10 sensors", "Basic analytics", "Email alerts", "7-day history"])
    pro        = await _plan("Pro",        99,  990,   50, True,
        ["Up to 50 sensors", "Advanced analytics", "SMS & email alerts", "90-day history", "API access"])
    enterprise = await _plan("Enterprise", 299, 2990, 500, False,
        ["Unlimited sensors", "Full analytics suite", "Priority support", "1-year history", "API access", "Custom integrations"])
    return starter, pro, enterprise


# ── Users ──────────────────────────────────────────────────────────────────────

async def _get_or_create_user(db, uid, name, email, password, role, farm, initials):
    existing = (await db.execute(select(User).where(User.id == uid))).scalars().first()
    if existing:
        print(f"User already exists: {existing.email}")
        return existing
    user = User(
        id=uid, name=name, email=email,
        hashed_password=hash_password(password),
        role=role, farm_name=farm, avatar_initials=initials,
        status=SubscriptionStatus.ACTIVE,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    print(f"Created user: {email}  ({role.value})")
    return user


# ── Subscriptions ──────────────────────────────────────────────────────────────

async def _ensure_subscription(db, user, plan, now):
    existing = (await db.execute(select(Subscription).where(Subscription.user_id == user.id))).scalars().first()
    if existing:
        return existing
    sub = Subscription(
        user_id=user.id, plan_id=plan.id,
        status=SubscriptionStatus.ACTIVE,
        billing_cycle=BillingCycle.MONTHLY,
        next_billing_date=now + timedelta(days=30),
        amount_paid=plan.price_monthly,
    )
    db.add(sub)
    await db.flush()
    for i in range(4):
        db.add(Invoice(
            subscription_id=sub.id,
            amount=plan.price_monthly,
            status=InvoiceStatus.PAID,
            billing_date=now - timedelta(days=30 * i),
        ))
    await db.commit()
    await db.refresh(sub)
    print(f"Created subscription ({plan.name}) + 4 invoices for {user.email}")
    return sub


# ── ESP32 sensors ──────────────────────────────────────────────────────────────

async def _ensure_esp32_sensors(db, user_id):
    data = [
        dict(id=TEMP_SENSOR_ID_1,   name="Field Temp Zone A",      type=SensorType.AIR_TEMPERATURE,
             location="North Field", zone="Zone A",  value=24.0,  unit="°C",    status=SensorStatus.ONLINE,   battery=90, signal_strength=88),
        dict(id=HUMIDITY_SENSOR_ID,  name="Field Humidity Zone A",  type=SensorType.HUMIDITY,
             location="North Field", zone="Zone A",  value=62.0,  unit="%",     status=SensorStatus.ONLINE,   battery=87, signal_strength=84),
        dict(id=SOIL_SENSOR_ID_1,    name="Soil Moisture Zone A",   type=SensorType.SOIL_MOISTURE,
             location="North Field", zone="Zone A",  value=45.0,  unit="%",     status=SensorStatus.ONLINE,   battery=80, signal_strength=90),
        dict(id=SOIL_SENSOR_ID_2,    name="Soil Moisture Zone B",   type=SensorType.SOIL_MOISTURE,
             location="South Field", zone="Zone B",  value=18.0,  unit="%",     status=SensorStatus.WARNING,  battery=22, signal_strength=55),
        dict(id=NITROGEN_SENSOR_ID,  name="Nitrogen Flux Zone B",   type=SensorType.NITROGEN_FLUX,
             location="South Field", zone="Zone B",  value=48.5,  unit="ppm",   status=SensorStatus.WARNING,  battery=85, signal_strength=78),
        dict(id=LEAF_SENSOR_ID,      name="Leaf Wetness Zone C",    type=SensorType.LEAF_WETNESS,
             location="East Field",  zone="Zone C",  value=0.75,  unit="index", status=SensorStatus.ONLINE,   battery=92, signal_strength=95),
        dict(id=TEMP_SENSOR_ID_2,    name="Greenhouse Temp Zone D", type=SensorType.AIR_TEMPERATURE,
             location="Greenhouse",  zone="Zone D",  value=41.2,  unit="°C",    status=SensorStatus.WARNING,  battery=95, signal_strength=99),
    ]
    return await _upsert_sensors(db, user_id, data)


# ── Admin sensors ──────────────────────────────────────────────────────────────

async def _ensure_admin_sensors(db, user_id):
    data = [
        dict(id=ADMIN_TEMP_ID,  name="Air Temp Block 1",      type=SensorType.AIR_TEMPERATURE,
             location="Block 1", zone="Zone 1", value=26.4,  unit="°C",    status=SensorStatus.ONLINE,  battery=88, signal_strength=92),
        dict(id=ADMIN_HUM_ID,   name="Humidity Block 1",       type=SensorType.HUMIDITY,
             location="Block 1", zone="Zone 1", value=71.3,  unit="%",     status=SensorStatus.ONLINE,  battery=74, signal_strength=80),
        dict(id=ADMIN_SOIL_ID,  name="Soil Moisture Block 2",  type=SensorType.SOIL_MOISTURE,
             location="Block 2", zone="Zone 2", value=0.0,   unit="%",     status=SensorStatus.OFFLINE, battery=0,  signal_strength=0),
        dict(id=ADMIN_NITRO_ID, name="Nitrogen Block 2",       type=SensorType.NITROGEN_FLUX,
             location="Block 2", zone="Zone 2", value=44.8,  unit="ppm",   status=SensorStatus.WARNING, battery=12, signal_strength=38),
        dict(id=ADMIN_LEAF_ID,  name="Leaf Wetness Block 3",   type=SensorType.LEAF_WETNESS,
             location="Block 3", zone="Zone 3", value=0.42,  unit="index", status=SensorStatus.ONLINE,  battery=96, signal_strength=97),
    ]
    return await _upsert_sensors(db, user_id, data)


async def _upsert_sensors(db, user_id, data):
    sensors, created = [], 0
    for d in data:
        existing = (await db.execute(select(Sensor).where(Sensor.id == d["id"]))).scalars().first()
        if existing:
            sensors.append(existing)
            continue
        s = Sensor(user_id=user_id, **d)
        db.add(s)
        sensors.append(s)
        created += 1
    if created:
        await db.commit()
        for s in sensors:
            try:
                await db.refresh(s)
            except Exception:
                pass
        print(f"Created {created} sensors.")
    return sensors


# ── ESP32 alerts ───────────────────────────────────────────────────────────────

async def _ensure_esp32_alerts(db, user_id, sensors, now):
    existing = (await db.execute(select(Alert).where(Alert.user_id == user_id))).scalars().first()
    if existing:
        print(f"Alerts already exist for esp32 user")
        return

    sensor_map = {s.id: s for s in sensors}
    s_soil2  = sensor_map.get(SOIL_SENSOR_ID_2)
    s_nitro  = sensor_map.get(NITROGEN_SENSOR_ID)
    s_hum    = sensor_map.get(HUMIDITY_SENSOR_ID)
    s_leaf   = sensor_map.get(LEAF_SENSOR_ID)
    s_temp2  = sensor_map.get(TEMP_SENSOR_ID_2)

    alerts = [
        # Unresolved — critical
        Alert(sensor_id=s_soil2.id,  user_id=user_id, severity=AlertSeverity.CRITICAL,
              message="Soil moisture Zone B critically low (18%) — irrigation required immediately", is_resolved=False),
        # Unresolved — high
        Alert(sensor_id=s_nitro.id,  user_id=user_id, severity=AlertSeverity.HIGH,
              message="Nitrogen flux Zone B exceeding safe threshold (48.5 ppm) — reduce fertiliser", is_resolved=False),
        Alert(sensor_id=s_temp2.id,  user_id=user_id, severity=AlertSeverity.HIGH,
              message="Greenhouse temperature spike detected (41.2 °C) — check ventilation", is_resolved=False),
        # Unresolved — medium
        Alert(sensor_id=s_hum.id,    user_id=user_id, severity=AlertSeverity.MEDIUM,
              message="Field humidity Zone A dropped below 40% — monitor crop stress levels", is_resolved=False),
        # Resolved — low (historical)
        Alert(sensor_id=s_leaf.id,   user_id=user_id, severity=AlertSeverity.LOW,
              message="Leaf wetness Zone C sensor signal degraded — resolved after reboot", is_resolved=True),
        Alert(sensor_id=s_soil2.id,  user_id=user_id, severity=AlertSeverity.MEDIUM,
              message="Soil moisture Zone B below 25% — previously resolved by irrigation", is_resolved=True),
    ]
    for a in alerts:
        db.add(a)
    await db.commit()
    print(f"Created {len(alerts)} alerts for esp32 user.")


# ── Admin alerts ───────────────────────────────────────────────────────────────

async def _ensure_admin_alerts(db, user_id, sensors, now):
    existing = (await db.execute(select(Alert).where(Alert.user_id == user_id))).scalars().first()
    if existing:
        print(f"Alerts already exist for admin user")
        return

    sensor_map = {s.id: s for s in sensors}
    s_soil  = sensor_map.get(ADMIN_SOIL_ID)
    s_nitro = sensor_map.get(ADMIN_NITRO_ID)
    s_hum   = sensor_map.get(ADMIN_HUM_ID)
    s_temp  = sensor_map.get(ADMIN_TEMP_ID)
    s_leaf  = sensor_map.get(ADMIN_LEAF_ID)

    alerts = [
        # Unresolved — critical
        Alert(sensor_id=s_soil.id,  user_id=user_id, severity=AlertSeverity.CRITICAL,
              message="Sensor offline — Soil Moisture Block 2 not responding for 6+ hours", is_resolved=False),
        # Unresolved — high
        Alert(sensor_id=s_nitro.id, user_id=user_id, severity=AlertSeverity.HIGH,
              message="Nitrogen Block 2 battery critically low (12%) — replace battery", is_resolved=False),
        Alert(sensor_id=s_nitro.id, user_id=user_id, severity=AlertSeverity.HIGH,
              message="Nitrogen levels dangerously high (44.8 ppm) — immediate action required", is_resolved=False),
        # Unresolved — medium
        Alert(sensor_id=s_hum.id,   user_id=user_id, severity=AlertSeverity.MEDIUM,
              message="Humidity Block 1 above 70% — risk of fungal disease, improve air circulation", is_resolved=False),
        # Resolved — low (historical)
        Alert(sensor_id=s_temp.id,  user_id=user_id, severity=AlertSeverity.LOW,
              message="Air temperature Block 1 slightly above average — no action needed", is_resolved=True),
        Alert(sensor_id=s_leaf.id,  user_id=user_id, severity=AlertSeverity.LOW,
              message="Leaf wetness Block 3 reading briefly interrupted — auto-recovered", is_resolved=True),
        Alert(sensor_id=s_soil.id,  user_id=user_id, severity=AlertSeverity.MEDIUM,
              message="Soil moisture Block 2 below threshold — resolved by manual watering", is_resolved=True),
    ]
    for a in alerts:
        db.add(a)
    await db.commit()
    print(f"Created {len(alerts)} alerts for admin user.")


# ── ESP32 reports ──────────────────────────────────────────────────────────────

async def _ensure_esp32_reports(db, user_id, now):
    existing = (await db.execute(select(Report).where(Report.user_id == user_id))).scalars().first()
    if existing:
        print(f"Reports already exist for esp32 user")
        return

    reports = [
        Report(user_id=user_id, name="Monthly Water Usage – June 2026",
               type=ReportType.IRRIGATION, status=ReportStatus.READY,   size_mb=1.4, file_format="PDF", generated_at=now - timedelta(days=2)),
        Report(user_id=user_id, name="Soil Analysis Report – Q2 2026",
               type=ReportType.SOIL,       status=ReportStatus.READY,   size_mb=3.1, file_format="PDF", generated_at=now - timedelta(days=8)),
        Report(user_id=user_id, name="Crop Health Summary – June 2026",
               type=ReportType.YIELD,      status=ReportStatus.READY,   size_mb=2.6, file_format="PDF", generated_at=now - timedelta(days=14)),
        Report(user_id=user_id, name="Pest Activity Log – Q2 2026",
               type=ReportType.PEST,       status=ReportStatus.READY,   size_mb=0.8, file_format="PDF", generated_at=now - timedelta(days=20)),
        Report(user_id=user_id, name="Nitrogen Flux Deep Analysis",
               type=ReportType.SOIL,       status=ReportStatus.GENERATING, size_mb=0.0, file_format="PDF", generated_at=now - timedelta(minutes=5)),
        Report(user_id=user_id, name="Irrigation Efficiency – May 2026",
               type=ReportType.IRRIGATION, status=ReportStatus.FAILED,  size_mb=0.0, file_format="PDF", generated_at=now - timedelta(days=30)),
    ]
    for r in reports:
        db.add(r)
    await db.commit()
    print(f"Created {len(reports)} reports for esp32 user.")


# ── Admin reports ──────────────────────────────────────────────────────────────

async def _ensure_admin_reports(db, user_id, now):
    existing = (await db.execute(select(Report).where(Report.user_id == user_id))).scalars().first()
    if existing:
        print(f"Reports already exist for admin user")
        return

    reports = [
        Report(user_id=user_id, name="Annual Yield Report – 2025",
               type=ReportType.YIELD,      status=ReportStatus.READY,      size_mb=5.2, file_format="PDF", generated_at=now - timedelta(days=45)),
        Report(user_id=user_id, name="Irrigation Efficiency – H1 2026",
               type=ReportType.IRRIGATION, status=ReportStatus.READY,      size_mb=2.9, file_format="PDF", generated_at=now - timedelta(days=10)),
        Report(user_id=user_id, name="Soil Composition Analysis – June 2026",
               type=ReportType.SOIL,       status=ReportStatus.READY,      size_mb=4.1, file_format="PDF", generated_at=now - timedelta(days=5)),
        Report(user_id=user_id, name="Pest Detection Report – Q1 2026",
               type=ReportType.PEST,       status=ReportStatus.READY,      size_mb=1.3, file_format="PDF", generated_at=now - timedelta(days=90)),
        Report(user_id=user_id, name="Block 2 Soil Recovery Analysis",
               type=ReportType.SOIL,       status=ReportStatus.GENERATING, size_mb=0.0, file_format="PDF", generated_at=now - timedelta(minutes=12)),
        Report(user_id=user_id, name="Q2 2026 Crop Yield Forecast",
               type=ReportType.YIELD,      status=ReportStatus.READY,      size_mb=3.7, file_format="PDF", generated_at=now - timedelta(days=3)),
        Report(user_id=user_id, name="Annual Pest Risk Assessment",
               type=ReportType.PEST,       status=ReportStatus.FAILED,     size_mb=0.0, file_format="PDF", generated_at=now - timedelta(days=60)),
    ]
    for r in reports:
        db.add(r)
    await db.commit()
    print(f"Created {len(reports)} reports for admin user.")


if __name__ == "__main__":
    asyncio.run(seed_test())
