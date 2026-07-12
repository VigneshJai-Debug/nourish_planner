import { Router } from "express";
import { getFavorites, addFavorite, removeFavorite } from "../controllers/favoriteController";
import { authenticateToken } from "../middleware/auth";

const router = Router();

router.get("/", authenticateToken, getFavorites);
router.post("/:recipeId", authenticateToken, addFavorite);
router.delete("/:recipeId", authenticateToken, removeFavorite);

export default router;
