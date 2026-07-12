import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { Recipe } from "../types";
import { RecipeCard } from "../components/RecipeCard";
import { HeartCrack, Trash } from "lucide-react";

export const Favorites: React.FC = () => {
  const queryClient = useQueryClient();
  const [deleteRecipeId, setDeleteRecipeId] = useState<string | null>(null);

  // Fetch Favorites
  const { data: favorites, isLoading, error } = useQuery<Recipe[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      const response = await api.get<Recipe[]>("/favorites");
      return response.data;
    },
  });

  // Toggle/Remove Favorite Mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (recipeId: string) => {
      // Removing favorite since it's the favorites page
      await api.delete(`/favorites/${recipeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  // Delete Recipe Mutation (owner only)
  const deleteRecipeMutation = useMutation({
    mutationFn: async (recipeId: string) => {
      await api.delete(`/recipes/${recipeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      setDeleteRecipeId(null);
    },
  });

  const handleToggleFavorite = (recipeId: string) => {
    toggleFavoriteMutation.mutate(recipeId);
  };

  const handleDeleteClick = (recipeId: string) => {
    setDeleteRecipeId(recipeId);
  };

  const handleConfirmDelete = () => {
    if (deleteRecipeId) {
      deleteRecipeMutation.mutate(deleteRecipeId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p className="text-stone-500 text-sm">Loading favorites...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-red-500">
        <p>Error loading favorites. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 border-b border-border-warm pb-4">
        <h1 className="text-3xl font-bold font-display text-stone-800">My Favorites</h1>
        <p className="text-stone-500 text-sm mt-1">Your personal collection of saved recipes</p>
      </div>

      {favorites && favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorited={true}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-border-warm rounded-none p-12 text-center max-w-lg mx-auto">
          <HeartCrack size={48} className="text-stone-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-stone-800">No Favorites Yet</h3>
          <p className="text-sm text-stone-500 mt-2">
            Browse recipes on the Home page and click the heart icon to save them here.
          </p>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteRecipeId && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-border-warm rounded-none p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <Trash size={20} className="text-red-500" /> Confirm Deletion
            </h3>
            <p className="text-stone-500 text-sm mt-3">
              Are you sure you want to delete this recipe? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteRecipeId(null)}
                className="px-4 py-2 border border-stone-200 text-stone-600 text-sm font-medium hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
              >
                Delete Recipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
