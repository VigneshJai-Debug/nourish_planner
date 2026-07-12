import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";

export const getFavorites = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        recipe: {
          include: {
            author: {
              select: {
                name: true,
              },
            },
            nutrition: true,
          },
        },
      },
      orderBy: {
        recipe: {
          createdAt: "desc",
        },
      },
    });

    // Extract the recipe details directly
    const recipes = favorites.map((fav) => fav.recipe);

    return res.status(200).json(recipes);
  } catch (error: any) {
    console.error("Get favorites error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addFavorite = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { recipeId } = req.params;

    // Check if recipe exists
    const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
    if (!recipe) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    // Check if already favorited to prevent duplicate error
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId: req.user.id,
          recipeId,
        },
      },
    });

    if (existingFavorite) {
      return res.status(400).json({ error: "Recipe is already favorited" });
    }

    // Create favorite
    const favorite = await prisma.favorite.create({
      data: {
        userId: req.user.id,
        recipeId,
      },
    });

    return res.status(201).json(favorite);
  } catch (error: any) {
    console.error("Add favorite error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const removeFavorite = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { recipeId } = req.params;

    // Check if favorite exists
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId: req.user.id,
          recipeId,
        },
      },
    });

    if (!existingFavorite) {
      return res.status(404).json({ error: "Favorite not found" });
    }

    // Delete favorite
    await prisma.favorite.delete({
      where: {
        userId_recipeId: {
          userId: req.user.id,
          recipeId,
        },
      },
    });

    return res.status(200).json({ message: "Favorite removed successfully" });
  } catch (error: any) {
    console.error("Remove favorite error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
