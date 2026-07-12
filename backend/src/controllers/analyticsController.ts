import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import { calculateTargets } from "./nutritionController";

// Build YYYY-MM-DD for N days ago from today
function dateNDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

// ─── GET /api/analytics/weekly ────────────────────────────────────────────────
export const getWeeklyAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const today = new Date().toISOString().split("T")[0];
    const sevenDaysAgo = dateNDaysAgo(6); // inclusive 7-day window

    const plans = await prisma.mealPlan.findMany({
      where: {
        userId: req.user.id,
        date: { gte: sevenDaysAgo, lte: today },
      },
      orderBy: { date: "asc" },
      include: { items: true },
    });

    // Build map for quick lookup
    const planMap = new Map(plans.map((p) => [p.date, p]));

    // Fill all 7 days (0 for missing)
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = dateNDaysAgo(6 - i);
      const plan = planMap.get(date);
      return {
        date,
        calories:      plan?.totalCalories      ?? 0,
        protein:       plan?.totalProtein        ?? 0,
        carbohydrates: plan?.totalCarbohydrates  ?? 0,
        fat:           plan?.totalFat            ?? 0,
        fiber:         plan?.totalFiber          ?? 0,
        recipeCount:   plan?.items.length        ?? 0,
        hasPlan:       !!plan,
      };
    });

    // Compute averages (only over days that have a plan)
    const loggedDays = days.filter((d) => d.hasPlan);
    const count = loggedDays.length || 1;
    const averages = {
      calories:      Math.round(loggedDays.reduce((s, d) => s + d.calories, 0)      / count),
      protein:       Math.round(loggedDays.reduce((s, d) => s + d.protein, 0)       / count),
      carbohydrates: Math.round(loggedDays.reduce((s, d) => s + d.carbohydrates, 0) / count),
      fat:           Math.round(loggedDays.reduce((s, d) => s + d.fat, 0)           / count),
      fiber:         Math.round(loggedDays.reduce((s, d) => s + d.fiber, 0)         / count),
    };

    return res.status(200).json({ days, averages, loggedDaysCount: loggedDays.length });
  } catch (error) {
    console.error("getWeeklyAnalytics error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// ─── GET /api/analytics/goals ─────────────────────────────────────────────────
export const getGoalTracking = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const targets = calculateTargets(user);
    const goalCalories = targets.goalCalories;
    const tolerance = 0.15; // ±15%

    // Fetch last 30 days for streak calculation
    const thirtyDaysAgo = dateNDaysAgo(29);
    const today = new Date().toISOString().split("T")[0];

    const plans = await prisma.mealPlan.findMany({
      where: {
        userId: req.user.id,
        date: { gte: thirtyDaysAgo, lte: today },
      },
      orderBy: { date: "desc" }, // newest first for streak
    });

    const planMap = new Map(plans.map((p) => [p.date, p]));

    // Streak: consecutive days back from today within ±15% of goal
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const date = dateNDaysAgo(i);
      const plan = planMap.get(date);
      if (!plan) break;
      const cal = plan.totalCalories;
      const withinTarget = cal >= goalCalories * (1 - tolerance) && cal <= goalCalories * (1 + tolerance);
      if (!withinTarget) break;
      streak++;
    }

    // Weekly consistency (last 7 days)
    const last7 = Array.from({ length: 7 }, (_, i) => dateNDaysAgo(i));
    const daysWithPlan = last7.filter((d) => planMap.has(d)).length;
    const weeklyConsistency = Math.round((daysWithPlan / 7) * 100);

    // Days on target in last 7
    const daysOnTarget = last7.filter((d) => {
      const p = planMap.get(d);
      if (!p) return false;
      return p.totalCalories >= goalCalories * (1 - tolerance) &&
             p.totalCalories <= goalCalories * (1 + tolerance);
    }).length;

    // Achievements
    const achievements: string[] = [];
    if (streak >= 7)  achievements.push("7-Day Streak 🔥");
    if (streak >= 3)  achievements.push("3-Day Streak ⚡");
    if (weeklyConsistency >= 80) achievements.push("80% Weekly Goal 🎯");
    if (weeklyConsistency === 100) achievements.push("Perfect Week 🏆");
    if (daysOnTarget >= 5) achievements.push("5 Days On Target ✅");

    return res.status(200).json({
      streak,
      weeklyConsistency,
      daysWithPlan,
      daysOnTarget,
      goalCalories,
      achievements,
    });
  } catch (error) {
    console.error("getGoalTracking error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
