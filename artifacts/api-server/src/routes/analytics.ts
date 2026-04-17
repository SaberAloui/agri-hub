import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/analytics/summary", async (_req, res): Promise<void> => {
  res.json({
    projected_yield: 1420,
    projected_yield_change: 29.1,
    water_efficiency: 87.4,
    water_efficiency_change: 5.2,
    ndvi_index: 0.73,
    ndvi_change: 0.06,
    soil_health_score: 82.1,
  });
});

router.get("/analytics/yield-trend", async (_req, res): Promise<void> => {
  res.json([
    { month: "Aug", actual: 620, forecast: 580 },
    { month: "Sep", actual: 710, forecast: 650 },
    { month: "Oct", actual: 840, forecast: 710 },
    { month: "Nov", actual: 790, forecast: 750 },
    { month: "Dec", actual: 1050, forecast: 920 },
    { month: "Jan", actual: 1420, forecast: 1100 },
  ]);
});

router.get("/analytics/zone-performance", async (_req, res): Promise<void> => {
  const zones = [];
  const zones_map: Record<string, { min: number; max: number; label: string }> = {
    A: { min: 72, max: 95, label: "North Field" },
    B: { min: 45, max: 75, label: "South Orchard" },
    C: { min: 60, max: 90, label: "West Vineyard" },
    D: { min: 55, max: 85, label: "East Paddock" },
  };

  const values: Record<string, number> = {
    "A1": 92, "A2": 88, "A3": 79, "A4": 85,
    "B1": 61, "B2": 48, "B3": 52, "B4": 67,
    "C1": 83, "C2": 76, "C3": 89, "C4": 72,
    "D1": 70, "D2": 64, "D3": 78, "D4": 58,
  };

  for (const [zoneId, value] of Object.entries(values)) {
    const prefix = zoneId[0];
    const zoneInfo = zones_map[prefix];
    let status = "medium";
    if (value >= 80) status = "high";
    else if (value < 60) status = "low";

    zones.push({
      zone_id: zoneId,
      zone_name: `${zoneInfo.label} - ${zoneId}`,
      value,
      status,
    });
  }

  res.json(zones);
});

router.get("/analytics/dashboard", async (_req, res): Promise<void> => {
  res.json({
    active_sensors: 4,
    total_sensors: 6,
    alerts_count: 2,
    acres_monitored: 347.5,
    last_rainfall_mm: 12.4,
    next_irrigation_hours: 6,
    crop_health_score: 82.1,
    recent_alerts: [
      {
        id: "alert-001",
        sensor_id: "SM-107",
        sensor_name: "Soil Moisture Sensor SM-107",
        message: "Battery critically low (18%). Replace battery soon.",
        severity: "high",
        timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
      },
      {
        id: "alert-002",
        sensor_id: "HM-055",
        sensor_name: "Humidity Sensor HM-055",
        message: "Sensor offline. Check connectivity and power.",
        severity: "critical",
        timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      },
      {
        id: "alert-003",
        sensor_id: "SM-107",
        sensor_name: "Soil Moisture Sensor SM-107",
        message: "Soil moisture below optimal threshold (42.1%). Consider irrigation.",
        severity: "medium",
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
    ],
  });
});

export default router;
