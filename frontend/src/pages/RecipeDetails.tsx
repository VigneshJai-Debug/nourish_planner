import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { Recipe } from "../types";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Heart, Edit, Trash2, Clock, Flame, Users, ChefHat } from "lucide-react";

export const RecipeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Fetch Recipe Details
  const { data: recipe, isLoading, error } = useQuery<Recipe>({
    queryKey: ["recipe", id],
    queryFn: async () => {
      const response = await api.get<Recipe>(`/recipes/${id}`);
      return response.data;
    },
  });

  // Fetch user favorites to check if this recipe is favorited
  const { data: favorites } = useQuery<Recipe[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      const response = await api.get<Recipe[]>("/favorites");
      return response.data;
    },
    enabled: !!user,
  });

  const isFavorited = !!favorites?.some((fav) => fav.id === id);
  const isOwner = user && recipe && recipe.authorId === user.id;

  // Toggle Favorite Mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await api.delete(`/favorites/${id}`);
      } else {
        await api.post(`/favorites/${id}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  // Delete Recipe Mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/recipes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      navigate("/");
    },
  });

  const handleToggleFavorite = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    toggleFavoriteMutation.mutate();
  };

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p className="text-stone-500 text-sm">Loading recipe details...</p>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-red-500">
        <p>Recipe not found or an error occurred.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Back button and actions row */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3 py-1.5 border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-medium transition-colors"
        >
          <ArrowLeft size={16} /> Back to recipes
        </button>

        <div className="flex items-center gap-2">
          {/* Favorite action */}
          {user && (
            <button
              onClick={handleToggleFavorite}
              className={`flex items-center gap-2 px-4 py-2 border text-sm font-medium transition-colors ${
                isFavorited
                  ? "bg-amber-brand-light border-amber-brand-light text-amber-brand hover:bg-amber-brand-light/70"
                  : "border-stone-200 text-stone-600 hover:border-amber-brand hover:text-amber-brand"
              }`}
            >
              <Heart size={16} fill={isFavorited ? "currentColor" : "none"} />
              <span>{isFavorited ? "Saved" : "Save Favorite"}</span>
            </button>
          )}

          {/* Owner actions */}
          {isOwner && (
            <>
              <Link
                to={`/recipes/${recipe.id}/edit`}
                className="flex items-center gap-2 px-4 py-2 border border-stone-200 text-stone-600 hover:text-stone-800 hover:border-stone-400 text-sm font-medium transition-colors"
              >
                <Edit size={16} />
                <span>Edit</span>
              </Link>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white border border-border-warm rounded-none p-6 md:p-10 space-y-8">
        {/* Title and meta info */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider bg-amber-brand-light text-amber-brand-dark px-2.5 py-0.5 rounded-none">
              {recipe.category}
            </span>
            <span className="text-xs text-stone-500 font-semibold uppercase tracking-wider">
              {recipe.difficulty}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display text-stone-800 leading-tight">
            {recipe.title}
          </h1>
          <div className="flex items-center gap-2 mt-3 text-stone-600 text-sm border-b border-stone-100 pb-5">
            <ChefHat size={16} className="text-stone-400" />
            <span>
              By <span className="font-semibold">{recipe.author?.name || "Unknown Chef"}</span>
            </span>
            <span className="text-stone-300">•</span>
            <span>Added {new Date(recipe.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-stone-600 italic text-base leading-relaxed">
          "{recipe.description}"
        </p>

        {/* Recipe stats row */}
        <div className="grid grid-cols-3 gap-4 border border-stone-100 bg-stone-50/50 p-4 text-center">
          <div className="flex flex-col items-center justify-center border-r border-stone-200/60 py-2">
            <Clock size={20} className="text-amber-brand mb-1" />
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Prep Time</span>
            <span className="text-sm font-bold text-stone-800 mt-0.5">{recipe.prepTime} mins</span>
          </div>
          <div className="flex flex-col items-center justify-center border-r border-stone-200/60 py-2">
            <Clock size={20} className="text-amber-brand mb-1" />
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Cook Time</span>
            <span className="text-sm font-bold text-stone-800 mt-0.5">{recipe.cookTime} mins</span>
          </div>
          <div className="flex flex-col items-center justify-center py-2">
            <Users size={20} className="text-amber-brand mb-1" />
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Servings</span>
            <span className="text-sm font-bold text-stone-800 mt-0.5">{recipe.servings} people</span>
          </div>
        </div>

        {/* Ingredients & Instructions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Ingredients list */}
          <div className="md:col-span-1 border-r-0 md:border-r border-stone-100 pr-0 md:pr-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2 mb-4">
              Ingredients
            </h3>
            <ul className="divide-y divide-stone-100">
              {recipe.ingredients?.map((ing) => (
                <li key={ing.id} className="py-2.5 flex justify-between text-sm">
                  <span className="text-stone-700">{ing.name}</span>
                  <span className="font-semibold text-stone-900 bg-amber-brand-light/40 px-1.5 py-0.5">
                    {ing.quantity} {ing.unit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Instructions list */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2 mb-4">
              Instructions
            </h3>
            <div className="text-stone-700 text-sm leading-relaxed whitespace-pre-line space-y-4">
              {recipe.instructions}
            </div>
          </div>
        </div>

        {/* Nutrition information */}
        {recipe.nutrition && (
          <div className="pt-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2 mb-4">
              Nutrition Breakdown (Per Serving)
            </h3>
            <div className="overflow-x-auto border border-border-warm">
              <table className="min-w-full divide-y divide-stone-200">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">Nutrient</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-stone-200 text-sm">
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium flex items-center gap-1.5">
                      <Flame size={14} className="text-stone-400" /> Calories
                    </td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.calories} kcal</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium">Protein</td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.protein} g</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium">Carbohydrates</td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.carbohydrates} g</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium">Fat</td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.fat} g</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium">Dietary Fiber</td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.fiber} g</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 text-stone-600 font-medium">Sugar</td>
                    <td className="px-6 py-3.5 text-stone-900 font-semibold">{recipe.nutrition.sugar} g</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-border-warm rounded-none p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <Trash2 size={20} className="text-red-500" /> Confirm Deletion
            </h3>
            <p className="text-stone-500 text-sm mt-3">
              Are you sure you want to delete this recipe? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-stone-200 text-stone-600 text-sm font-medium hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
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
