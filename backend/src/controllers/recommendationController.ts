import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import { calculateTargets } from "./nutritionController";

// Calorie allocation per meal type (% of daily goal)
const MEAL_SHARE: Record<string, number> = {
  BREAKFAST: 0.25,
  LUNCH:     0.35,
  DINNER:    0.30,
  SNACK:     0.10,
};

// Simple ingredient-name based allergen keyword lookup
const ALLERGEN_KEYWORDS: Record<string, string[]> = {
  Dairy:   ["milk", "cheese", "butter", "cream", "yogurt", "whey", "mozzarella", "parmesan", "feta", "cheddar"],
  Nuts:    ["almond", "cashew", "walnut", "peanut", "pistachio", "pecan", "hazelnut", "pine nut", "tahini"],
  Soy:     ["soy", "tofu", "edamame", "miso", "tempeh"],
  Gluten:  ["flour", "bread", "wheat", "pasta", "barley", "rye", "oat", "noodle", "crouton", "tortilla", "pita"],
  Eggs:    ["egg"],
  Seafood: ["salmon", "tuna", "shrimp", "prawn", "crab", "lobster", "fish", "seafood", "anchovy", "cod", "tilapia"],
};

function containsAllergen(ingredientNames: string[], restriction: string): boolean {
  const keywords = ALLERGEN_KEYWORDS[restriction] ?? [];
  return ingredientNames.some((name) =>
    keywords.some((kw) => name.toLowerCase().includes(kw))
  );
}

function scoreRecipe(recipe: any, opts: {
  budget: number;
  isVegPreferred: boolean;
  restrictions: string[];
  goal: string;
  dietaryPreference: string;
}): { score: number; reason: string; status: "success" | "warning" | "danger" } {
  const cal = recipe.nutrition?.calories ?? 0;
  const protein = recipe.nutrition?.protein ?? 0;
  const carbs = recipe.nutrition?.carbohydrates ?? 0;
  let score = 0;
  let reason = "";
  let status: "success" | "warning" | "danger" = "success";

  // 1. Calorie fit (0–50 pts)
  if (cal > 0 && opts.budget > 0) {
    const diff = Math.abs(cal - opts.budget) / opts.budget;
    const calScore = Math.max(0, Math.round(50 * (1 - diff / 0.5)));
    score += calScore;
    
    if (cal <= opts.budget) {
      if (calScore > 20) {
        reason = `~${cal} kcal — fits your ${Math.round(opts.budget)} kcal remaining budget`;
        status = "success";
      } else {
        reason = `~${cal} kcal`;
        status = "success";
      }
    } else {
      if (diff <= 0.15) {
        reason = `~${cal} kcal — slightly over your ${Math.round(opts.budget)} kcal remaining budget`;
        status = "warning";
      } else {
        reason = `~${cal} kcal — over your remaining budget`;
        status = "danger";
      }
    }
  } else if (opts.budget <= 0) {
    score -= 30;
    reason = `~${cal} kcal — over meal limit`;
    status = "danger";
  }

  // 2. Vegetarian/Vegan preference (excluding Eggs)
  const ingredientNames = (recipe.ingredients ?? []).map((i: any) => i.name as string);
  
  if (opts.isVegPreferred) {
    if (recipe.isVegetarian && !containsAllergen(ingredientNames, "Eggs")) {
      score += 20;
    } else {
      score -= 100; // Hard penalty to completely hide non-veg items and eggs
    }
  }

  // 3. Allergen penalties (−20 pts each matched restriction)
  for (const restriction of opts.restrictions) {
    if (containsAllergen(ingredientNames, restriction)) {
      score -= 20;
    }
  }

  // 4. Goal bonus (0–10 pts)
  if (opts.budget > 0) {
    if (opts.goal === "LOSE" && cal < opts.budget) score += 10;
    if (opts.goal === "GAIN" && cal > opts.budget * 0.8) score += 10;
  }

  // 5. Dietary Preference & Goal synergy (0-30 pts)
  if (opts.dietaryPreference === "HIGH_PROTEIN") {
    if (protein >= 25) {
      score += 20;
      reason = `${protein}g protein — great for High Protein diet`;
      if (opts.goal === "LOSE") score += 10; // Muscle preservation during cut
      if (opts.goal === "GAIN") score += 10; // Muscle building during bulk
    }
  } else if (opts.dietaryPreference === "KETO") {
    if (carbs <= 15) {
      score += 20;
      reason = `Only ${carbs}g carbs — perfect for Keto`;
      if (opts.goal === "LOSE") score += 10; // Synergy with fat burning
    } else {
      score -= 30; // Heavy penalty for high carbs on Keto
    }
  } else if (opts.dietaryPreference === "GLUTEN_FREE") {
    if (!containsAllergen(ingredientNames, "Gluten")) {
      score += 20;
    }
  }

  return { score, reason: reason || `~${cal} kcal`, status };
}

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const mealType = (req.query.mealType as string ?? "DINNER").toUpperCase();
    const date     = req.query.date as string ?? new Date().toISOString().split("T")[0];

    // User profile
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const targets = calculateTargets(user);
    const restrictions: string[] = JSON.parse(user.dietaryRestrictions || "[]");
    const isVegPreferred = ["VEGETARIAN", "VEGAN"].includes(user.diet);

    // Today's consumed calories by mealType
    const plan = await prisma.mealPlan.findUnique({
      where: { userId_date: { userId: user.id, date } },
      include: {
        items: {
          include: { recipe: { include: { nutrition: true } } },
        },
      },
    });

    const consumedForMeal = (plan?.items ?? [])
      .filter((item) => item.mealType === mealType)
      .reduce((sum, item) => sum + (item.recipe.nutrition?.calories ?? 0), 0);

    const mealBudget = Math.round(targets.goalCalories * (MEAL_SHARE[mealType] ?? 0.25));
    const remaining  = mealBudget - consumedForMeal;

    // Fetch all recipes with nutrition + ingredients
    const recipes = await prisma.recipe.findMany({
      include: { nutrition: true, ingredients: true },
    });

    // Score + sort
    const scored = recipes
      .map((recipe) => ({
        recipe,
        ...scoreRecipe(recipe, {
          budget:         remaining,
          isVegPreferred,
          restrictions,
          goal:           user.goal,
          dietaryPreference: user.dietaryPreference,
        }),
      }))
      .filter((r) => r.score >= -40)
      .sort((a, b) => b.score - a.score);

    return res.status(200).json({
      mealType,
      date,
      remainingCalories: remaining,
      mealBudget,
      recommendations: scored.map(({ recipe, score, reason, status }) => ({
        id:          recipe.id,
        title:       recipe.title,
        category:    recipe.category,
        isVegetarian: recipe.isVegetarian,
        calories:    recipe.nutrition?.calories ?? 0,
        protein:     recipe.nutrition?.protein  ?? 0,
        carbohydrates: recipe.nutrition?.carbohydrates ?? 0,
        fat:         recipe.nutrition?.fat      ?? 0,
        score,
        reason,
        status,
      })),
    });
  } catch (error) {
    console.error("getRecommendations error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
