import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { addMealItem, updateMealItem, deleteMealItem } from "../controllers/mealItemController";

const router = Router();

router.use(authenticateToken);

router.post("/", addMealItem);
router.put("/:id", updateMealItem);
router.delete("/:id", deleteMealItem);

export default router;
