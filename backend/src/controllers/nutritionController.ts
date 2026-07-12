import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";

// ─── BMR / TDEE logic ─────────────────────────────────────────────────────────

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  SEDENTARY:          1.2,
  LIGHTLY_ACTIVE:     1.375,
  MODERATELY_ACTIVE:  1.55,
  VERY_ACTIVE:        1.725,
  EXTRA_ACTIVE:       1.9,
};

export function calculateTargets(user: {
  age: number; gender: string; height: number; weight: number;
  activityLevel: string; goal: string;
}) {
  // Mifflin-St Jeor BMR
  const base = 10 * user.weight + 6.25 * user.height - 5 * user.age;
  const bmr = Math.round(
    user.gender === "MALE"   ? base + 5   :
    user.gender === "FEMALE" ? base - 161 :
    (base + 5 + base - 161) / 2           // OTHER = average
  );

  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[user.activityLevel] ?? 1.55));

  const goalCalories =
    user.goal === "LOSE"   ? tdee - 500 :
    user.goal === "GAIN"   ? tdee + 300 :
    tdee; // MAINTAIN

  // Macro targets
  const targetProtein = Math.round(user.weight * 1.6);              // g
  const targetFat     = Math.round((goalCalories * 0.30) / 9);      // g (30% of cals)
  const targetCarbs   = Math.round(
    (goalCalories - targetProtein * 4 - targetFat * 9) / 4          // g (remainder)
  );
  const targetFiber   = user.gender === "FEMALE" ? 25 : 38;         // g (DRI)

  return { bmr, tdee, goalCalories, targetProtein, targetCarbs, targetFat, targetFiber };
}

// ─── GET /api/nutrition/targets ───────────────────────────────────────────────

export const getNutritionTargets = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const targets = calculateTargets(user);
    return res.status(200).json(targets);
  } catch (error) {
    console.error("getNutritionTargets error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
