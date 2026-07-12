import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { getRecommendations } from "../controllers/recommendationController";

const router = Router();
router.use(authenticateToken);
router.get("/", getRecommendations);
export default router;
