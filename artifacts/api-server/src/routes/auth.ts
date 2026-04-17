import { Router, type IRouter } from "express";
import { logger } from "../lib/logger";
import { LoginBody } from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_USER = {
  id: "user-001",
  name: "Julian Sterling",
  email: "estate-manager@sterlingfarms.com",
  role: "Estate Manager",
  farm_name: "Sterling Farms",
  avatar_initials: "JS",
};

const MOCK_PASSWORD = "password123";
const MOCK_TOKEN = "mock-jwt-token-agrisense-pro-2024";

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid login request");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  if (
    email !== MOCK_USER.email ||
    password !== MOCK_PASSWORD
  ) {
    req.log.warn({ email }, "Invalid credentials");
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  req.log.info({ email }, "User logged in");
  res.json({
    access_token: MOCK_TOKEN,
    token_type: "bearer",
    user: MOCK_USER,
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (token !== MOCK_TOKEN) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }

  logger.debug("Returning current user");
  res.json(MOCK_USER);
});

export default router;
