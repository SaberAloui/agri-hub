import { Router, type IRouter } from "express";
import { GetSensorsQueryParams, GetSensorByIdParams } from "@workspace/api-zod";

const router: IRouter = Router();

type SensorType = "SOIL_MOISTURE" | "AIR_TEMPERATURE" | "NITROGEN_FLUX" | "LEAF_WETNESS" | "HUMIDITY";
type SensorStatus = "ONLINE" | "WARNING" | "OFFLINE";

interface Sensor {
  id: string;
  name: string;
  type: SensorType;
  location: string;
  zone: string;
  value: number;
  unit: string;
  status: SensorStatus;
  battery: number;
  last_updated: string;
  signal_strength: number;
}

const MOCK_SENSORS: Sensor[] = [
  {
    id: "SM-104",
    name: "Soil Moisture Sensor SM-104",
    type: "SOIL_MOISTURE",
    location: "North Field",
    zone: "A",
    value: 68.4,
    unit: "%",
    status: "ONLINE",
    battery: 87,
    last_updated: new Date(Date.now() - 5 * 60000).toISOString(),
    signal_strength: 94,
  },
  {
    id: "SM-107",
    name: "Soil Moisture Sensor SM-107",
    type: "SOIL_MOISTURE",
    location: "South Orchard",
    zone: "B",
    value: 42.1,
    unit: "%",
    status: "WARNING",
    battery: 18,
    last_updated: new Date(Date.now() - 12 * 60000).toISOString(),
    signal_strength: 78,
  },
  {
    id: "AT-201",
    name: "Air Temperature Sensor AT-201",
    type: "AIR_TEMPERATURE",
    location: "West Vineyard",
    zone: "C",
    value: 27.8,
    unit: "°C",
    status: "ONLINE",
    battery: 95,
    last_updated: new Date(Date.now() - 2 * 60000).toISOString(),
    signal_strength: 98,
  },
  {
    id: "NF-312",
    name: "Nitrogen Flux Sensor NF-312",
    type: "NITROGEN_FLUX",
    location: "North Field",
    zone: "A",
    value: 4.2,
    unit: "ppm",
    status: "ONLINE",
    battery: 72,
    last_updated: new Date(Date.now() - 8 * 60000).toISOString(),
    signal_strength: 89,
  },
  {
    id: "LW-089",
    name: "Leaf Wetness Sensor LW-089",
    type: "LEAF_WETNESS",
    location: "East Paddock",
    zone: "D",
    value: 91.0,
    unit: "%",
    status: "ONLINE",
    battery: 60,
    last_updated: new Date(Date.now() - 3 * 60000).toISOString(),
    signal_strength: 85,
  },
  {
    id: "HM-055",
    name: "Humidity Sensor HM-055",
    type: "HUMIDITY",
    location: "South Orchard",
    zone: "B",
    value: 55.3,
    unit: "%",
    status: "OFFLINE",
    battery: 0,
    last_updated: new Date(Date.now() - 6 * 3600000).toISOString(),
    signal_strength: 0,
  },
];

router.get("/sensors", async (req, res): Promise<void> => {
  const parsed = GetSensorsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { location, type, status, page = 1, size = 20 } = parsed.data;

  let filtered = MOCK_SENSORS;

  if (location) {
    filtered = filtered.filter((s) =>
      s.location.toLowerCase().includes(String(location).toLowerCase())
    );
  }
  if (type) {
    filtered = filtered.filter((s) => s.type === type);
  }
  if (status) {
    filtered = filtered.filter((s) => s.status === status);
  }

  const pageNum = Number(page);
  const sizeNum = Number(size);
  const start = (pageNum - 1) * sizeNum;
  const items = filtered.slice(start, start + sizeNum);

  res.json({
    items,
    total: filtered.length,
    page: pageNum,
    size: sizeNum,
  });
});

router.get("/sensors/stats", async (_req, res): Promise<void> => {
  const active = MOCK_SENSORS.filter((s) => s.status === "ONLINE").length;
  const warning = MOCK_SENSORS.filter((s) => s.status === "WARNING").length;
  const offline = MOCK_SENSORS.filter((s) => s.status === "OFFLINE").length;
  const avgBattery =
    MOCK_SENSORS.reduce((sum, s) => sum + s.battery, 0) / MOCK_SENSORS.length;

  res.json({
    active_count: active,
    warning_count: warning,
    offline_count: offline,
    total_data_points: 148_293,
    gateway_health: 98.7,
    avg_battery: Math.round(avgBattery * 10) / 10,
  });
});

router.get("/sensors/:sensorId", async (req, res): Promise<void> => {
  const params = GetSensorByIdParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sensor = MOCK_SENSORS.find((s) => s.id === params.data.sensorId);
  if (!sensor) {
    res.status(404).json({ error: "Sensor not found" });
    return;
  }

  res.json(sensor);
});

export default router;
