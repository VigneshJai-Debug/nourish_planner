import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import { z } from "zod";

// Zod Validation Schemas
const ingredientSchema = z.object({
  name: z.string().min(1, "Ingredient name is required"),
  quantity: z.number().positive("Quantity must be a positive number"),
  unit: z.string().min(1, "Unit is required"),
});

const nutritionSchema = z.object({
  calories: z.number().int().nonnegative("Calories must be a non-negative integer"),
  protein: z.number().int().nonnegative("Protein must be a non-negative integer"),
  carbohydrates: z.number().int().nonnegative("Carbohydrates must be a non-negative integer"),
  fat: z.number().int().nonnegative("Fat must be a non-negative integer"),
  fiber: z.number().int().nonnegative("Fiber must be a non-negative integer"),
  sugar: z.number().int().nonnegative("Sugar must be a non-negative integer"),
});

const recipeCreateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  prepTime: z.number().int().nonnegative("Preparation time must be a non-negative integer"),
  cookTime: z.number().int().nonnegative("Cook time must be a non-negative integer"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  servings: z.number().int().positive("Servings must be a positive integer"),
  category: z.string().min(1, "Category is required"),
  instructions: z.string().min(1, "Instructions are required"),
  isVegetarian: z.boolean().default(false),
  ingredients: z.array(ingredientSchema).min(1, "At least one ingredient is required"),
  nutrition: nutritionSchema,
});

// Controllers
export const getAllRecipes = async (req: AuthRequest, res: Response) => {
  try {
    const { search, category, difficulty, isVegetarian } = req.query;

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
      ];
    }

    if (category) {
      whereClause.category = String(category);
    }

    if (difficulty) {
      whereClause.difficulty = String(difficulty);
    }

    // Filter by vegetarian status when explicitly requested
    if (isVegetarian === "true") {
      whereClause.isVegetarian = true;
    } else if (isVegetarian === "false") {
      whereClause.isVegetarian = false;
    }

    const recipes = await prisma.recipe.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            name: true,
          },
        },
        nutrition: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(recipes);
  } catch (error: any) {
    console.error("Get all recipes error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getRecipeById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const recipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            name: true,
          },
        },
        ingredients: true,
        nutrition: true,
      },
    });

    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    return res.status(200).json(recipe);
  } catch (error: any) {
    console.error("Get recipe by id error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createRecipe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const validation = recipeCreateSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const {
      title,
      description,
      prepTime,
      cookTime,
      difficulty,
      servings,
      category,
      instructions,
      isVegetarian,
      ingredients,
      nutrition,
    } = validation.data;

    // Create recipe with ingredients and nutrition nested
    const recipe = await prisma.recipe.create({
      data: {
        title,
        description,
        prepTime,
        cookTime,
        difficulty,
        servings,
        category,
        instructions,
        isVegetarian,
        authorId: req.user.id,
        ingredients: {
          create: ingredients,
        },
        nutrition: {
          create: nutrition,
        },
      },
      include: {
        ingredients: true,
        nutrition: true,
      },
    });

    return res.status(201).json(recipe);
  } catch (error: any) {
    console.error("Create recipe error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updateRecipe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;

    // Find existing recipe to check ownership
    const recipe = await prisma.recipe.findUnique({ where: { id } });
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    if (recipe.authorId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: You do not own this recipe" });
    }

    const validation = recipeCreateSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }

    const {
      title,
      description,
      prepTime,
      cookTime,
      difficulty,
      servings,
      category,
      instructions,
      isVegetarian,
      ingredients,
      nutrition,
    } = validation.data;

    // Perform database transactions to safely update ingredients
    await prisma.$transaction(async (tx) => {
      // 1. Delete all existing ingredients
      await tx.ingredient.deleteMany({ where: { recipeId: id } });

      // 2. Update the recipe, nutrition, and insert new ingredients
      await tx.recipe.update({
        where: { id },
        data: {
          title,
          description,
          prepTime,
          cookTime,
          difficulty,
          servings,
          category,
          instructions,
          isVegetarian,
          ingredients: {
            create: ingredients,
          },
          nutrition: {
            update: nutrition,
          },
        },
      });
    });

    // Fetch updated recipe
    const updatedRecipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: true,
        nutrition: true,
      },
    });

    return res.status(200).json(updatedRecipe);
  } catch (error: any) {
    console.error("Update recipe error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteRecipe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;

    const recipe = await prisma.recipe.findUnique({ where: { id } });
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    if (recipe.authorId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: You do not own this recipe" });
    }

    // Delete recipe (cascade deletes ingredients, nutrition, and favorites)
    await prisma.recipe.delete({ where: { id } });

    return res.status(200).json({ message: "Recipe deleted successfully" });
  } catch (error: any) {
    console.error("Delete recipe error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
