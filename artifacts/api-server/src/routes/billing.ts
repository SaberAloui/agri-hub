import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/billing/plans", async (_req, res): Promise<void> => {
  res.json([
    {
      id: "starter",
      name: "Starter",
      price_monthly: 49,
      price_yearly: 470,
      sensor_limit: 10,
      is_popular: false,
      features: [
        "Up to 10 sensors",
        "Basic analytics dashboard",
        "Monthly reports",
        "Email alerts",
        "5GB data storage",
        "Community support",
      ],
    },
    {
      id: "professional",
      name: "Professional",
      price_monthly: 199,
      price_yearly: 1910,
      sensor_limit: 50,
      is_popular: true,
      features: [
        "Up to 50 sensors",
        "Advanced analytics & forecasting",
        "Weekly & custom reports",
        "SMS + Email alerts",
        "50GB data storage",
        "Zone performance heatmaps",
        "API access",
        "Priority support",
      ],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price_monthly: 599,
      price_yearly: 5750,
      sensor_limit: 500,
      is_popular: false,
      features: [
        "Unlimited sensors",
        "AI-powered yield predictions",
        "Real-time custom reports",
        "Multi-channel alerts",
        "Unlimited data storage",
        "Multi-farm management",
        "White-label options",
        "Dedicated account manager",
        "SLA guarantee",
      ],
    },
  ]);
});

router.get("/billing/subscription", async (_req, res): Promise<void> => {
  res.json({
    plan_id: "professional",
    plan_name: "Professional",
    status: "active",
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-02-15T00:00:00Z").toISOString(),
    amount: 199,
    sensors_used: 6,
    sensors_limit: 50,
  });
});

export default router;
