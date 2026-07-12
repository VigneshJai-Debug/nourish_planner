import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { getNutritionTargets } from "../controllers/nutritionController";

const router = Router();
router.use(authenticateToken);
router.get("/targets", getNutritionTargets);
export default router;
