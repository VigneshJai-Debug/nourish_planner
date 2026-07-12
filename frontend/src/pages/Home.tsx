import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { Recipe } from "../types";
import { RecipeCard } from "../components/RecipeCard";
import { useAuth } from "../context/AuthContext";
import { Search, Filter, Trash, HeartCrack, Leaf, Drumstick } from "lucide-react";
import { useNavigate } from "react-router-dom";

type VegFilter = "all" | "veg" | "non-veg";

export const Home: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Search & Filtering State
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [vegFilter, setVegFilter] = useState<VegFilter>("all");
  const [deleteRecipeId, setDeleteRecipeId] = useState<string | null>(null);

  // Fetch Recipes based on search/filters
  const { data: recipes, isLoading, error } = useQuery<Recipe[]>({
    queryKey: ["recipes", search, category, difficulty, vegFilter],
    queryFn: async () => {
      const response = await api.get<Recipe[]>("/recipes", {
        params: {
          search: search || undefined,
          category: category || undefined,
          difficulty: difficulty || undefined,
          isVegetarian:
            vegFilter === "veg" ? "true" :
            vegFilter === "non-veg" ? "false" :
            undefined,
        },
      });
      return response.data;
    },
  });

  // Fetch user favorites list to check favorited cards
  const { data: favorites } = useQuery<Recipe[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      const response = await api.get<Recipe[]>("/favorites");
      return response.data;
    },
    enabled: !!user,
  });

  const favoritesSet = new Set(favorites?.map((fav) => fav.id) || []);

  // Toggle Favorite Mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (recipeId: string) => {
      const isFav = favoritesSet.has(recipeId);
      if (isFav) {
        await api.delete(`/favorites/${recipeId}`);
      } else {
        await api.post(`/favorites/${recipeId}`);
      }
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
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      setDeleteRecipeId(null);
    },
  });

  const handleToggleFavorite = (recipeId: string) => {
    if (!user) {
      navigate("/login");
      return;
    }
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

  const categories = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack", "Salad", "Soup", "Drink"];
  const difficulties: { label: string; value: string }[] = [
    { label: "Easy",   value: "EASY" },
    { label: "Medium", value: "MEDIUM" },
    { label: "Hard",   value: "HARD" },
  ];

  const vegToggleOptions: { label: string; value: VegFilter; icon?: React.ReactNode }[] = [
    { label: "All", value: "all" },
    {
      label: "Vegetarian",
      value: "veg",
      icon: <Leaf size={13} className="flex-shrink-0" />,
    },
    {
      label: "Non-Veg",
      value: "non-veg",
      icon: <Drumstick size={13} className="flex-shrink-0" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search and Filters Header */}
      <div className="bg-white border border-stone-200 p-6 mb-8">
        <h1 className="text-2xl font-bold text-stone-800 mb-5">Discover Recipes</h1>

        {/* Top filter row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {/* Search bar */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
            <input
              type="text"
              id="recipe-search"
              placeholder="Search recipes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 border border-stone-200 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" size={12} />
          </div>

          {/* Difficulty filter */}
          <div className="relative">
            <select
              id="difficulty-filter"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2 border border-stone-200 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors appearance-none cursor-pointer"
            >
              <option value="">All Difficulties</option>
              {difficulties.map((diff) => (
                <option key={diff.value} value={diff.value}>{diff.label}</option>
              ))}
            </select>
            <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" size={12} />
          </div>
        </div>

        {/* Veg / Non-Veg Toggle Strip */}
        <div className="flex items-center gap-0 border border-stone-200 w-fit" role="group" aria-label="Dietary filter">
          {vegToggleOptions.map(({ label, value, icon }) => {
            const isActive = vegFilter === value;
            const activeClass =
              value === "veg"
                ? "bg-emerald-600 border-emerald-600 text-white"
                : value === "non-veg"
                ? "bg-amber-600 border-amber-600 text-white"
                : "bg-stone-800 border-stone-800 text-white";
            return (
              <button
                key={value}
                id={`veg-filter-${value}`}
                onClick={() => setVegFilter(value)}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors border-r border-stone-200 last:border-r-0 ${
                  isActive
                    ? activeClass
                    : "text-stone-600 hover:bg-stone-50"
                }`}
              >
                {icon}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipes Display Grid */}
      {isLoading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <p className="text-stone-500 text-sm">Searching for recipes...</p>
        </div>
      ) : error ? (
        <div className="min-h-[40vh] flex items-center justify-center text-red-500">
          <p>Failed to load recipes. Please try again later.</p>
        </div>
      ) : recipes && recipes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorited={favoritesSet.has(recipe.id)}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-none p-12 text-center max-w-lg mx-auto">
          <HeartCrack size={48} className="text-stone-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-stone-800">No Recipes Found</h3>
          <p className="text-sm text-stone-500 mt-2">
            Try adjusting your search filters or add a new recipe to start the collection.
          </p>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteRecipeId && (
        <div className="fixed inset-0 bg-stone-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-stone-200 rounded-none p-6 max-w-md w-full">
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
