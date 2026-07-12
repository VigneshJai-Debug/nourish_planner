import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { getWeeklyAnalytics, getGoalTracking } from "../controllers/analyticsController";

const router = Router();
router.use(authenticateToken);
router.get("/weekly", getWeeklyAnalytics);
router.get("/goals", getGoalTracking);
export default router;
