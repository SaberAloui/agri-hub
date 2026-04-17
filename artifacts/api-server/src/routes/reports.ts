import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/reports", async (_req, res): Promise<void> => {
  res.json([
    {
      id: "rpt-001",
      name: "Q1 2024 Yield Analysis Report",
      type: "YIELD",
      generated_at: new Date("2024-01-15T10:30:00Z").toISOString(),
      size_mb: 2.4,
      file_format: "PDF",
      status: "ready",
    },
    {
      id: "rpt-002",
      name: "December Irrigation Efficiency Report",
      type: "IRRIGATION",
      generated_at: new Date("2024-01-08T14:15:00Z").toISOString(),
      size_mb: 1.8,
      file_format: "PDF",
      status: "ready",
    },
    {
      id: "rpt-003",
      name: "Soil Nutrient Profile - North Field",
      type: "SOIL",
      generated_at: new Date("2023-12-20T09:00:00Z").toISOString(),
      size_mb: 3.1,
      file_format: "PDF",
      status: "ready",
    },
    {
      id: "rpt-004",
      name: "Pest & Disease Risk Assessment - Jan 2024",
      type: "PEST",
      generated_at: new Date("2024-01-20T16:45:00Z").toISOString(),
      size_mb: 0.9,
      file_format: "PDF",
      status: "generating",
    },
  ]);
});

router.get("/reports/templates", async (_req, res): Promise<void> => {
  res.json([
    {
      id: "tmpl-001",
      name: "Yield Analysis",
      description: "Comprehensive yield performance analysis with historical comparisons and forecasts",
      type: "YIELD",
      estimated_time_minutes: 3,
    },
    {
      id: "tmpl-002",
      name: "Irrigation Efficiency",
      description: "Water usage efficiency report with optimization recommendations",
      type: "IRRIGATION",
      estimated_time_minutes: 2,
    },
    {
      id: "tmpl-003",
      name: "Soil Health Profile",
      description: "Detailed soil nutrient and moisture analysis across all monitored zones",
      type: "SOIL",
      estimated_time_minutes: 5,
    },
    {
      id: "tmpl-004",
      name: "Pest & Disease Risk",
      description: "Environmental risk assessment for common agricultural pests and diseases",
      type: "PEST",
      estimated_time_minutes: 4,
    },
  ]);
});

export default router;
