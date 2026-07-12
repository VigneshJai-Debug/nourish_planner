import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import { z } from "zod";
import PDFDocument from "pdfkit";
import { uploadToBlobStorage } from "../utils/azureStorage";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Recalculates and persists the nutrition totals for a MealPlan
 * by summing the Nutrition records of all its MealItems' recipes.
 * Always called after any add / update / remove item operation.
 */
async function recalculateMealPlanNutrition(mealPlanId: string) {
  const items = await prisma.mealItem.findMany({
    where: { mealPlanId },
    include: { recipe: { include: { nutrition: true } } },
  });

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbohydrates = 0;
  let totalFat = 0;
  let totalFiber = 0;

  for (const item of items) {
    const n = item.recipe.nutrition;
    if (n) {
      totalCalories += n.calories;
      totalProtein += n.protein;
      totalCarbohydrates += n.carbohydrates;
      totalFat += n.fat;
      totalFiber += n.fiber;
    }
  }

  await prisma.mealPlan.update({
    where: { id: mealPlanId },
    data: { totalCalories, totalProtein, totalCarbohydrates, totalFat, totalFiber },
  });
}

// ─── Schemas ─────────────────────────────────────────────────────────────────

const createPlanSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

const duplicatePlanSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

// ─── Controllers ─────────────────────────────────────────────────────────────

/** GET /api/meal-plans — all plans for the logged-in user, newest first */
export const getAllMealPlans = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const plans = await prisma.mealPlan.findMany({
      where: { userId: req.user.id },
      orderBy: { date: "desc" },
      include: {
        items: {
          include: {
            recipe: { include: { nutrition: true } },
          },
        },
      },
    });

    return res.status(200).json(plans);
  } catch (error) {
    console.error("getAllMealPlans error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** GET /api/meal-plans/date/:date — plan for a specific YYYY-MM-DD */
export const getMealPlanByDate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { date } = req.params;

    const plan = await prisma.mealPlan.findUnique({
      where: { userId_date: { userId: req.user.id, date } },
      include: {
        items: {
          include: {
            recipe: { include: { nutrition: true, ingredients: true } },
          },
        },
      },
    });

    if (!plan) return res.status(404).json({ error: "No meal plan found for this date" });

    return res.status(200).json(plan);
  } catch (error) {
    console.error("getMealPlanByDate error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** POST /api/meal-plans — create an empty plan for a date */
export const createMealPlan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const validation = createPlanSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const { date } = validation.data;

    // Check for existing plan on this date
    const existing = await prisma.mealPlan.findUnique({
      where: { userId_date: { userId: req.user.id, date } },
    });
    if (existing) {
      return res.status(409).json({ error: "A meal plan already exists for this date" });
    }

    const plan = await prisma.mealPlan.create({
      data: { userId: req.user.id, date },
      include: { items: true },
    });

    return res.status(201).json(plan);
  } catch (error) {
    console.error("createMealPlan error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** DELETE /api/meal-plans/:id — delete plan + all items (cascade) */
export const deleteMealPlan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const plan = await prisma.mealPlan.findUnique({ where: { id } });
    if (!plan) return res.status(404).json({ error: "Meal plan not found" });
    if (plan.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    await prisma.mealPlan.delete({ where: { id } });

    return res.status(200).json({ message: "Meal plan deleted" });
  } catch (error) {
    console.error("deleteMealPlan error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/** POST /api/meal-plans/:id/duplicate — copy a plan to a new date */
export const duplicateMealPlan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const validation = duplicatePlanSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const { date } = validation.data;

    // Verify ownership of source plan
    const source = await prisma.mealPlan.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!source) return res.status(404).json({ error: "Source meal plan not found" });
    if (source.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    // Check target date doesn't already have a plan
    const existing = await prisma.mealPlan.findUnique({
      where: { userId_date: { userId: req.user.id, date } },
    });
    if (existing) {
      return res.status(409).json({ error: "A meal plan already exists for the target date" });
    }

    // Create new plan and copy items
    const newPlan = await prisma.mealPlan.create({
      data: {
        userId: req.user.id,
        date,
        totalCalories: source.totalCalories,
        totalProtein: source.totalProtein,
        totalCarbohydrates: source.totalCarbohydrates,
        totalFat: source.totalFat,
        totalFiber: source.totalFiber,
        items: {
          create: source.items.map((item) => ({
            recipeId: item.recipeId,
            mealType: item.mealType,
          })),
        },
      },
      include: {
        items: {
          include: {
            recipe: { include: { nutrition: true } },
          },
        },
      },
    });

    return res.status(201).json(newPlan);
  } catch (error) {
    console.error("duplicateMealPlan error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const exportMealPlan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id } = req.params;

    const plan = await prisma.mealPlan.findUnique({
      where: { id },
      include: {
        items: {
          include: { recipe: { include: { nutrition: true } } }
        }
      }
    });

    if (!plan) return res.status(404).json({ error: "Meal plan not found" });
    if (plan.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    // Generate PDF in memory
    const doc = new PDFDocument({ margin: 50 });
    const buffers: Buffer[] = [];
    doc.on("data", (chunk: any) => buffers.push(chunk));
    
    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(buffers)));
    });

    // Write PDF Content
    doc.fontSize(20).text(`Meal Plan Report — ${plan.date}`, { underline: true });
    doc.moveDown();
    doc.fontSize(14).text(`Total Nutrition Progress:`);
    doc.fontSize(12).text(`- Calories: ${plan.totalCalories} kcal`);
    doc.text(`- Protein: ${plan.totalProtein}g`);
    doc.text(`- Carbohydrates: ${plan.totalCarbohydrates}g`);
    doc.text(`- Fat: ${plan.totalFat}g`);
    doc.text(`- Fiber: ${plan.totalFiber}g`);
    doc.moveDown();

    doc.fontSize(14).text("Planned Meals:");
    for (const item of plan.items) {
      doc.fontSize(12).text(`[${item.mealType}] ${item.recipe.title} (${item.recipe.nutrition?.calories} kcal)`);
    }

    doc.end();
    const pdfBuffer = await pdfPromise;

    // Upload to Azure Storage
    const fileName = `mealplans/${req.user.id}/${plan.date}_${Date.now()}.pdf`;
    const downloadUrl = await uploadToBlobStorage(pdfBuffer, fileName, "application/pdf");

    return res.status(200).json({ downloadUrl });
  } catch (error: any) {
    console.error("exportMealPlan error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};

export { recalculateMealPlanNutrition };
