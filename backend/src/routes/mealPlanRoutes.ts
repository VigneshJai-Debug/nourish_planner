import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import {
  getAllMealPlans,
  getMealPlanByDate,
  createMealPlan,
  deleteMealPlan,
  duplicateMealPlan,
  exportMealPlan,
} from "../controllers/mealPlanController";

const router = Router();

// All meal plan routes require authentication
router.use(authenticateToken);

router.get("/", getAllMealPlans);
router.get("/date/:date", getMealPlanByDate);
router.post("/", createMealPlan);
router.delete("/:id", deleteMealPlan);
router.post("/:id/duplicate", duplicateMealPlan);
router.post("/:id/export", exportMealPlan);

export default router;
