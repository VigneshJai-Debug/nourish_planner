import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import { z } from "zod";
import { recalculateMealPlanNutrition } from "./mealPlanController";

const MEAL_TYPES = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as const;

const addItemSchema = z.object({
  mealPlanId: z.string().min(1, "mealPlanId is required"),
  recipeId: z.string().min(1, "recipeId is required"),
  mealType: z.enum(MEAL_TYPES),
});

const updateItemSchema = z.object({
  mealType: z.enum(MEAL_TYPES),
});

/** POST /api/meal-items — add a recipe to a meal plan section */
export const addMealItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const validation = addItemSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const { mealPlanId, recipeId, mealType } = validation.data;

    // Verify the meal plan belongs to this user
    const plan = await prisma.mealPlan.findUnique({ where: { id: mealPlanId } });
    if (!plan) return res.status(404).json({ error: "Meal plan not found" });
    if (plan.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    // Verify the recipe exists
    const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    const item = await prisma.mealItem.create({
      data: { mealPlanId, recipeId, mealType },
      include: {
        recipe: { include: { nutrition: true } },
      },
    });

    // Recalculate plan totals
    await recalculateMealPlanNutrition(mealPlanId);

    // Return updated plan
    const updatedPlan = await prisma.mealPlan.findUnique({
      where: { id: mealPlanId },
      include: {
        items: { include: { recipe: { include: { nutrition: true, ingredients: true } } } },
      },
    });

    return res.status(201).json({ item, plan: updatedPlan });
  } catch (error) {
    console.error("addMealItem error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** PUT /api/meal-items/:id — change the mealType of an item */
export const updateMealItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const validation = updateItemSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const { mealType } = validation.data;

    // Verify ownership via the parent plan
    const item = await prisma.mealItem.findUnique({
      where: { id },
      include: { mealPlan: true },
    });
    if (!item) return res.status(404).json({ error: "Meal item not found" });
    if (item.mealPlan.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    await prisma.mealItem.update({ where: { id }, data: { mealType } });

    // Return updated plan (no nutrition change, just category change)
    const updatedPlan = await prisma.mealPlan.findUnique({
      where: { id: item.mealPlanId },
      include: {
        items: { include: { recipe: { include: { nutrition: true, ingredients: true } } } },
      },
    });

    return res.status(200).json({ plan: updatedPlan });
  } catch (error) {
    console.error("updateMealItem error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** DELETE /api/meal-items/:id — remove an item from a meal plan */
export const deleteMealItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const item = await prisma.mealItem.findUnique({
      where: { id },
      include: { mealPlan: true },
    });
    if (!item) return res.status(404).json({ error: "Meal item not found" });
    if (item.mealPlan.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    const mealPlanId = item.mealPlanId;
    await prisma.mealItem.delete({ where: { id } });

    // Recalculate plan totals
    await recalculateMealPlanNutrition(mealPlanId);

    // Return updated plan
    const updatedPlan = await prisma.mealPlan.findUnique({
      where: { id: mealPlanId },
      include: {
        items: { include: { recipe: { include: { nutrition: true, ingredients: true } } } },
      },
    });

    return res.status(200).json({ plan: updatedPlan });
  } catch (error) {
    console.error("deleteMealItem error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
