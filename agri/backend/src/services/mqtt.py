import asyncio
import json
import logging
from datetime import datetime, timezone

import aiomqtt
from sqlalchemy import select

from src.db.session import AsyncSessionLocal
from src.models.sensor import Sensor
from src.models.enums import SensorStatus

logger = logging.getLogger(__name__)

BROKER_HOST = "127.0.0.1"
BROKER_PORT = 1883
TOPIC       = "agrihub/sensors/#"   # wildcard — catches all sensor topics


async def _handle_message(payload: str):
    try:
        data = json.loads(payload)
    except json.JSONDecodeError:
        logger.warning("MQTT: non-JSON payload ignored")
        return

    sensor_id = data.get("sensor_id")
    if not sensor_id:
        return

    try:
        value    = float(data.get("value", 0))
        battery  = int(data.get("battery", 100))
        signal   = int(data.get("signal_strength", 100))
        status   = SensorStatus(data.get("status", "ONLINE").upper())
    except (ValueError, KeyError):
        status = SensorStatus.ONLINE

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Sensor).where(Sensor.id == sensor_id))
        sensor = result.scalars().first()
        if sensor is None:
            logger.warning(f"MQTT: unknown sensor_id {sensor_id}")
            return
        sensor.value          = value
        sensor.battery        = battery
        sensor.signal_strength = signal
        sensor.status         = status
        sensor.last_updated   = datetime.now(timezone.utc)
        await db.commit()
        logger.info(f"MQTT: sensor {sensor_id} → value={value}")


async def mqtt_listener():
    while True:
        try:
            async with aiomqtt.Client(BROKER_HOST, BROKER_PORT) as client:
                await client.subscribe(TOPIC)
                logger.info(f"MQTT: subscribed to '{TOPIC}' on {BROKER_HOST}:{BROKER_PORT}")
                async for message in client.messages:
                    await _handle_message(message.payload.decode())
        except aiomqtt.MqttError as exc:
            logger.error(f"MQTT connection lost ({exc}) — retrying in 5 s")
            await asyncio.sleep(5)
