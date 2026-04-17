import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import sensorsRouter from "./sensors";
import analyticsRouter from "./analytics";
import reportsRouter from "./reports";
import billingRouter from "./billing";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(sensorsRouter);
router.use(analyticsRouter);
router.use(reportsRouter);
router.use(billingRouter);
router.use(adminRouter);

export default router;
