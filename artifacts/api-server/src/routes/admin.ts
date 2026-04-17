import { Router, type IRouter } from "express";
import {
  AdminLoginBody,
  GetAdminUsersQueryParams,
  CreateAdminUserBody,
  GetAdminUserParams,
  UpdateAdminUserParams,
  UpdateAdminUserBody,
  DeleteAdminUserParams,
  GetAdminUserBillingParams,
  GetAdminActivityQueryParams,
  GetAdminRevenueQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const ADMIN_TOKEN = "super-admin-jwt-agrisense-2024";
const ADMIN_CREDENTIALS = {
  email: "superadmin@agrisensepro.com",
  password: "admin2024",
};

type UserStatus = "active" | "suspended" | "pending";
type BillingCycle = "monthly" | "yearly";

interface MockUser {
  id: string;
  name: string;
  email: string;
  role: string;
  farm_name: string;
  avatar_initials: string;
  status: UserStatus;
  plan_id: string;
  plan_name: string;
  sensors_count: number;
  created_at: string;
  last_login: string;
  monthly_revenue: number;
  billing_cycle: BillingCycle;
  next_billing_date: string;
}

let MOCK_USERS: MockUser[] = [
  {
    id: "usr-001",
    name: "Julian Sterling",
    email: "estate-manager@sterlingfarms.com",
    role: "Estate Manager",
    farm_name: "Sterling Farms",
    avatar_initials: "JS",
    status: "active",
    plan_id: "professional",
    plan_name: "Professional",
    sensors_count: 6,
    created_at: new Date("2023-06-15T08:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 2 * 3600000).toISOString(),
    monthly_revenue: 199,
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-02-15T00:00:00Z").toISOString(),
  },
  {
    id: "usr-002",
    name: "Maria Gonzalez",
    email: "maria@sunrisevineyard.com",
    role: "Farm Owner",
    farm_name: "Sunrise Vineyard",
    avatar_initials: "MG",
    status: "active",
    plan_id: "enterprise",
    plan_name: "Enterprise",
    sensors_count: 48,
    created_at: new Date("2023-03-20T09:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 1 * 3600000).toISOString(),
    monthly_revenue: 599,
    billing_cycle: "yearly",
    next_billing_date: new Date("2024-03-20T00:00:00Z").toISOString(),
  },
  {
    id: "usr-003",
    name: "Thomas Beaumont",
    email: "t.beaumont@beaumont-agriculture.co.uk",
    role: "Agronomist",
    farm_name: "Beaumont Agriculture",
    avatar_initials: "TB",
    status: "active",
    plan_id: "professional",
    plan_name: "Professional",
    sensors_count: 22,
    created_at: new Date("2023-09-01T10:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 5 * 3600000).toISOString(),
    monthly_revenue: 199,
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-02-01T00:00:00Z").toISOString(),
  },
  {
    id: "usr-004",
    name: "Aisha Nkosi",
    email: "aisha@greenveld.co.za",
    role: "Farm Owner",
    farm_name: "Greenveld Estate",
    avatar_initials: "AN",
    status: "suspended",
    plan_id: "starter",
    plan_name: "Starter",
    sensors_count: 4,
    created_at: new Date("2023-11-10T12:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 30 * 24 * 3600000).toISOString(),
    monthly_revenue: 0,
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-01-10T00:00:00Z").toISOString(),
  },
  {
    id: "usr-005",
    name: "Luca Ferretti",
    email: "luca.ferretti@ferretti-ag.it",
    role: "Estate Manager",
    farm_name: "Ferretti Agritech",
    avatar_initials: "LF",
    status: "active",
    plan_id: "starter",
    plan_name: "Starter",
    sensors_count: 8,
    created_at: new Date("2023-12-05T08:30:00Z").toISOString(),
    last_login: new Date(Date.now() - 12 * 3600000).toISOString(),
    monthly_revenue: 49,
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-02-05T00:00:00Z").toISOString(),
  },
  {
    id: "usr-006",
    name: "Sophie Delacroix",
    email: "s.delacroix@domaine-delacroix.fr",
    role: "Farm Owner",
    farm_name: "Domaine Delacroix",
    avatar_initials: "SD",
    status: "pending",
    plan_id: "professional",
    plan_name: "Professional",
    sensors_count: 0,
    created_at: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    last_login: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    monthly_revenue: 199,
    billing_cycle: "yearly",
    next_billing_date: new Date("2025-01-18T00:00:00Z").toISOString(),
  },
  {
    id: "usr-007",
    name: "Samuel Owusu",
    email: "s.owusu@goldcoastfarms.gh",
    role: "Agronomist",
    farm_name: "Gold Coast Farms",
    avatar_initials: "SO",
    status: "active",
    plan_id: "enterprise",
    plan_name: "Enterprise",
    sensors_count: 112,
    created_at: new Date("2023-01-15T07:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 30 * 60000).toISOString(),
    monthly_revenue: 599,
    billing_cycle: "yearly",
    next_billing_date: new Date("2024-01-15T00:00:00Z").toISOString(),
  },
  {
    id: "usr-008",
    name: "Rachel Kim",
    email: "rachel.kim@kimfarms.kr",
    role: "Estate Manager",
    farm_name: "Kim Family Farms",
    avatar_initials: "RK",
    status: "active",
    plan_id: "professional",
    plan_name: "Professional",
    sensors_count: 31,
    created_at: new Date("2023-07-22T11:00:00Z").toISOString(),
    last_login: new Date(Date.now() - 3 * 3600000).toISOString(),
    monthly_revenue: 199,
    billing_cycle: "monthly",
    next_billing_date: new Date("2024-02-22T00:00:00Z").toISOString(),
  },
];

// ── Admin Login ──────────────────────────────────────────────────────────────
router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;
  if (email !== ADMIN_CREDENTIALS.email || password !== ADMIN_CREDENTIALS.password) {
    res.status(401).json({ error: "Invalid admin credentials" });
    return;
  }
  res.json({
    access_token: ADMIN_TOKEN,
    token_type: "bearer",
    admin: { id: "admin-001", name: "Super Admin", email: ADMIN_CREDENTIALS.email },
  });
});

// ── Platform Stats ────────────────────────────────────────────────────────────
router.get("/admin/stats", async (_req, res): Promise<void> => {
  const active = MOCK_USERS.filter((u) => u.status === "active").length;
  const suspended = MOCK_USERS.filter((u) => u.status === "suspended").length;
  const totalSensors = MOCK_USERS.reduce((s, u) => s + u.sensors_count, 0);
  const mrr = MOCK_USERS.filter((u) => u.status === "active").reduce((s, u) => s + u.monthly_revenue, 0);

  const byPlan: Record<string, { name: string; count: number; revenue: number }> = {
    starter: { name: "Starter", count: 0, revenue: 49 },
    professional: { name: "Professional", count: 0, revenue: 199 },
    enterprise: { name: "Enterprise", count: 0, revenue: 599 },
  };
  MOCK_USERS.filter((u) => u.status === "active").forEach((u) => {
    if (byPlan[u.plan_id]) byPlan[u.plan_id].count++;
  });

  res.json({
    total_users: MOCK_USERS.length,
    active_users: active,
    suspended_users: suspended,
    total_sensors: totalSensors,
    monthly_recurring_revenue: mrr,
    annual_recurring_revenue: mrr * 12,
    revenue_growth_pct: 18.4,
    avg_sensors_per_user: Math.round((totalSensors / MOCK_USERS.length) * 10) / 10,
    churn_rate: 2.1,
    plan_breakdown: Object.entries(byPlan).map(([id, p]) => ({
      plan_id: id,
      plan_name: p.name,
      user_count: p.count,
      revenue: p.count * p.revenue,
    })),
  });
});

// ── Revenue Trend ─────────────────────────────────────────────────────────────
router.get("/admin/revenue", async (req, res): Promise<void> => {
  const parsed = GetAdminRevenueQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const trend = [
    { month: "Feb", revenue: 2840, new_users: 2, churned_users: 0 },
    { month: "Mar", revenue: 3190, new_users: 3, churned_users: 1 },
    { month: "Apr", revenue: 3490, new_users: 2, churned_users: 0 },
    { month: "May", revenue: 3780, new_users: 4, churned_users: 1 },
    { month: "Jun", revenue: 4100, new_users: 3, churned_users: 0 },
    { month: "Jul", revenue: 4560, new_users: 5, churned_users: 1 },
    { month: "Aug", revenue: 5020, new_users: 4, churned_users: 0 },
    { month: "Sep", revenue: 5480, new_users: 6, churned_users: 1 },
    { month: "Oct", revenue: 5890, new_users: 3, churned_users: 0 },
    { month: "Nov", revenue: 6240, new_users: 5, churned_users: 1 },
    { month: "Dec", revenue: 7010, new_users: 7, churned_users: 0 },
    { month: "Jan", revenue: 7640, new_users: 8, churned_users: 1 },
  ];

  const months = Number(parsed.data.months ?? 12);
  res.json(trend.slice(-months));
});

// ── Activity Log ──────────────────────────────────────────────────────────────
router.get("/admin/activity", async (req, res): Promise<void> => {
  const parsed = GetAdminActivityQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const activity = [
    { id: "act-001", type: "user_created", message: "New user registered and account confirmed", user_id: "usr-006", user_name: "Sophie Delacroix", timestamp: new Date(Date.now() - 2 * 24 * 3600000).toISOString(), metadata: {} },
    { id: "act-002", type: "payment_success", message: "Monthly subscription payment processed — $199", user_id: "usr-001", user_name: "Julian Sterling", timestamp: new Date(Date.now() - 3 * 24 * 3600000).toISOString(), metadata: { amount: 199 } },
    { id: "act-003", type: "login", message: "Admin login from new IP address", user_id: "usr-002", user_name: "Maria Gonzalez", timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), metadata: {} },
    { id: "act-004", type: "sensor_added", message: "4 new sensors registered to the network", user_id: "usr-007", user_name: "Samuel Owusu", timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), metadata: { count: 4 } },
    { id: "act-005", type: "plan_changed", message: "Subscription upgraded from Starter to Professional", user_id: "usr-005", user_name: "Luca Ferretti", timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), metadata: { from: "starter", to: "professional" } },
    { id: "act-006", type: "user_suspended", message: "Account suspended due to payment failure (3 attempts)", user_id: "usr-004", user_name: "Aisha Nkosi", timestamp: new Date(Date.now() - 30 * 24 * 3600000).toISOString(), metadata: {} },
    { id: "act-007", type: "payment_failed", message: "Subscription renewal failed — card declined", user_id: "usr-004", user_name: "Aisha Nkosi", timestamp: new Date(Date.now() - 31 * 24 * 3600000).toISOString(), metadata: { amount: 49 } },
    { id: "act-008", type: "payment_success", message: "Annual subscription renewed — $5,750", user_id: "usr-007", user_name: "Samuel Owusu", timestamp: new Date(Date.now() - 5 * 24 * 3600000).toISOString(), metadata: { amount: 5750 } },
    { id: "act-009", type: "login", message: "User logged in", user_id: "usr-003", user_name: "Thomas Beaumont", timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), metadata: {} },
    { id: "act-010", type: "payment_success", message: "Monthly subscription payment processed — $199", user_id: "usr-003", user_name: "Thomas Beaumont", timestamp: new Date(Date.now() - 7 * 24 * 3600000).toISOString(), metadata: { amount: 199 } },
    { id: "act-011", type: "sensor_added", message: "12 new sensors registered to the network", user_id: "usr-002", user_name: "Maria Gonzalez", timestamp: new Date(Date.now() - 10 * 24 * 3600000).toISOString(), metadata: { count: 12 } },
    { id: "act-012", type: "user_created", message: "New user registered", user_id: "usr-008", user_name: "Rachel Kim", timestamp: new Date("2023-07-22T11:00:00Z").toISOString(), metadata: {} },
    { id: "act-013", type: "plan_changed", message: "Subscription upgraded from Professional to Enterprise", user_id: "usr-007", user_name: "Samuel Owusu", timestamp: new Date("2023-08-01T09:00:00Z").toISOString(), metadata: { from: "professional", to: "enterprise" } },
    { id: "act-014", type: "payment_success", message: "Monthly subscription payment — $199", user_id: "usr-008", user_name: "Rachel Kim", timestamp: new Date(Date.now() - 9 * 24 * 3600000).toISOString(), metadata: { amount: 199 } },
    { id: "act-015", type: "login", message: "User logged in", user_id: "usr-001", user_name: "Julian Sterling", timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), metadata: {} },
    { id: "act-016", type: "login", message: "User logged in", user_id: "usr-007", user_name: "Samuel Owusu", timestamp: new Date(Date.now() - 30 * 60000).toISOString(), metadata: {} },
    { id: "act-017", type: "payment_success", message: "Monthly subscription payment — $49", user_id: "usr-005", user_name: "Luca Ferretti", timestamp: new Date(Date.now() - 12 * 24 * 3600000).toISOString(), metadata: { amount: 49 } },
    { id: "act-018", type: "sensor_added", message: "2 new sensors registered", user_id: "usr-005", user_name: "Luca Ferretti", timestamp: new Date(Date.now() - 14 * 24 * 3600000).toISOString(), metadata: { count: 2 } },
    { id: "act-019", type: "plan_changed", message: "Billing cycle changed from monthly to yearly", user_id: "usr-002", user_name: "Maria Gonzalez", timestamp: new Date("2023-04-01T10:00:00Z").toISOString(), metadata: {} },
    { id: "act-020", type: "user_created", message: "New user registered", user_id: "usr-001", user_name: "Julian Sterling", timestamp: new Date("2023-06-15T08:00:00Z").toISOString(), metadata: {} },
  ];

  const limit = Number(parsed.data.limit ?? 20);
  res.json(activity.slice(0, limit));
});

// ── List Users ─────────────────────────────────────────────────────────────────
router.get("/admin/users", async (req, res): Promise<void> => {
  const parsed = GetAdminUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { search, status, plan_id, page = 1, size = 20 } = parsed.data;
  let filtered = MOCK_USERS;

  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.farm_name.toLowerCase().includes(q)
    );
  }
  if (status) filtered = filtered.filter((u) => u.status === status);
  if (plan_id) filtered = filtered.filter((u) => u.plan_id === plan_id);

  const pageNum = Number(page);
  const sizeNum = Number(size);
  const items = filtered.slice((pageNum - 1) * sizeNum, pageNum * sizeNum);

  res.json({ items, total: filtered.length, page: pageNum, size: sizeNum });
});

// ── Create User ───────────────────────────────────────────────────────────────
router.post("/admin/users", async (req, res): Promise<void> => {
  const parsed = CreateAdminUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, farm_name, role, plan_id, billing_cycle } = parsed.data;

  if (MOCK_USERS.find((u) => u.email === email)) {
    res.status(400).json({ error: "A user with this email already exists" });
    return;
  }

  const planNames: Record<string, string> = {
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
  };
  const planRevenue: Record<string, number> = {
    starter: 49,
    professional: 199,
    enterprise: 599,
  };

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();

  const newUser: MockUser = {
    id: `usr-${String(MOCK_USERS.length + 1).padStart(3, "0")}`,
    name,
    email,
    role,
    farm_name,
    avatar_initials: initials,
    status: "pending",
    plan_id,
    plan_name: planNames[plan_id] ?? plan_id,
    sensors_count: 0,
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString(),
    monthly_revenue: planRevenue[plan_id] ?? 0,
    billing_cycle: billing_cycle as BillingCycle,
    next_billing_date: new Date(Date.now() + 30 * 24 * 3600000).toISOString(),
  };

  MOCK_USERS.push(newUser);
  res.status(201).json(newUser);
});

// ── Get User ──────────────────────────────────────────────────────────────────
router.get("/admin/users/:userId", async (req, res): Promise<void> => {
  const params = GetAdminUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const user = MOCK_USERS.find((u) => u.id === params.data.userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

// ── Update User ───────────────────────────────────────────────────────────────
router.patch("/admin/users/:userId", async (req, res): Promise<void> => {
  const params = UpdateAdminUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateAdminUserBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const idx = MOCK_USERS.findIndex((u) => u.id === params.data.userId);
  if (idx === -1) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const planNames: Record<string, string> = {
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
  };
  const planRevenue: Record<string, number> = {
    starter: 49,
    professional: 199,
    enterprise: 599,
  };

  const updates = body.data;
  const existing = MOCK_USERS[idx];
  MOCK_USERS[idx] = {
    ...existing,
    ...(updates.name && { name: updates.name }),
    ...(updates.farm_name && { farm_name: updates.farm_name }),
    ...(updates.role && { role: updates.role }),
    ...(updates.status && { status: updates.status as UserStatus }),
    ...(updates.plan_id && {
      plan_id: updates.plan_id,
      plan_name: planNames[updates.plan_id] ?? updates.plan_id,
      monthly_revenue: planRevenue[updates.plan_id] ?? existing.monthly_revenue,
    }),
    ...(updates.billing_cycle && { billing_cycle: updates.billing_cycle as BillingCycle }),
  };

  res.json(MOCK_USERS[idx]);
});

// ── Delete User ───────────────────────────────────────────────────────────────
router.delete("/admin/users/:userId", async (req, res): Promise<void> => {
  const params = DeleteAdminUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const idx = MOCK_USERS.findIndex((u) => u.id === params.data.userId);
  if (idx === -1) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  MOCK_USERS.splice(idx, 1);
  res.sendStatus(204);
});

// ── User Billing ──────────────────────────────────────────────────────────────
router.get("/admin/users/:userId/billing", async (req, res): Promise<void> => {
  const params = GetAdminUserBillingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const user = MOCK_USERS.find((u) => u.id === params.data.userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const invoiceTemplates = [
    { months: 0, status: "paid" },
    { months: 1, status: "paid" },
    { months: 2, status: "paid" },
    { months: 3, status: "paid" },
    { months: 4, status: "paid" },
    { months: 5, status: user.id === "usr-004" ? "failed" : "paid" },
    { months: 6, status: "paid" },
  ];

  const invoices = invoiceTemplates.map((t, i) => ({
    id: `inv-${user.id}-${String(i + 1).padStart(3, "0")}`,
    amount: user.monthly_revenue,
    status: t.status,
    billing_date: new Date(
      new Date(user.next_billing_date).getTime() - t.months * 30 * 24 * 3600000
    ).toISOString(),
    plan_name: user.plan_name,
    billing_cycle: user.billing_cycle,
  }));

  res.json({
    user_id: user.id,
    plan_id: user.plan_id,
    plan_name: user.plan_name,
    status: user.status,
    billing_cycle: user.billing_cycle,
    monthly_amount: user.monthly_revenue,
    next_billing_date: user.next_billing_date,
    total_paid: invoices
      .filter((inv) => inv.status === "paid")
      .reduce((s, inv) => s + inv.amount, 0),
    invoices,
  });
});

export default router;
