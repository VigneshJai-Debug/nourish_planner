import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { MealType, MEAL_TYPE_LABELS, RecommendationsResponse, RecommendedRecipe, MealPlan } from "../types";
import { Leaf, Zap, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";

const MEAL_TABS: { type: MealType; label: string }[] = [
  { type: "BREAKFAST", label: "Breakfast" },
  { type: "LUNCH",     label: "Lunch" },
  { type: "DINNER",    label: "Dinner" },
  { type: "SNACK",     label: "Snack" },
];

const TAB_COLORS: Record<MealType, string> = {
  BREAKFAST: "border-amber-600 text-amber-700",
  LUNCH:     "border-emerald-600 text-emerald-700",
  DINNER:    "border-violet-600 text-violet-700",
  SNACK:     "border-pink-600 text-pink-700",
};

interface Props {
  date: string; // YYYY-MM-DD
  currentPlan: MealPlan | null;
}

export const RecipeRecommendations: React.FC<Props> = ({ date, currentPlan }) => {
  const [activeMeal, setActiveMeal] = useState<MealType>("DINNER");
  const queryClient = useQueryClient();

  const { data, isLoading, error, isFetching } = useQuery<RecommendationsResponse>({
    queryKey: ["recommendations", activeMeal, date],
    queryFn: async () => {
      const res = await api.get<RecommendationsResponse>("/recommendations", {
        params: { mealType: activeMeal, date },
      });
      return res.data;
    },
  });

  const [addingId, setAddingId] = useState<string | null>(null);

  const createPlanMutation = useMutation({
    mutationFn: () => api.post<MealPlan>("/meal-plans", { date }),
  });

  const addItemMutation = useMutation({
    mutationFn: ({ planId, recipeId, mealType }: { planId: string; recipeId: string; mealType: MealType }) =>
      api.post("/meal-items", { mealPlanId: planId, recipeId, mealType }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meal-plan", date] });
      queryClient.invalidateQueries({ queryKey: ["recommendations", activeMeal, date] });
    },
  });

  const handleAddRecipe = async (recipeId: string) => {
    setAddingId(recipeId);
    try {
      let planId = currentPlan?.id;
      if (!planId) {
        const newPlan = await createPlanMutation.mutateAsync();
        planId = newPlan.data.id;
      }
      await addItemMutation.mutateAsync({ planId, recipeId, mealType: activeMeal });
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="relative bg-white border border-stone-200">
      {isFetching && !isLoading && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10 transition-opacity">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Updating recommendations...</span>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-stone-100">
        <Zap size={16} className="text-amber-600" />
        <h2 className="text-sm font-bold uppercase tracking-wider text-stone-600">
          Smart Recommendations
        </h2>
      </div>

      {/* Meal type tabs */}
      <div className="flex border-b border-stone-100">
        {MEAL_TABS.map(({ type, label }) => (
          <button
            key={type}
            onClick={() => setActiveMeal(type)}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
              activeMeal === type
                ? TAB_COLORS[type]
                : "border-transparent text-stone-400 hover:text-stone-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Remaining budget banner */}
      {data && (
        <div className="px-5 py-3 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
          <p className="text-xs text-stone-600">
            <span className="font-bold text-amber-700">
              {data.remainingCalories < 0 ? `${Math.abs(data.remainingCalories)} kcal over limit` : `${data.remainingCalories} kcal remaining`}
            </span>{" "}
            for <span className="font-semibold">{MEAL_TYPE_LABELS[activeMeal].toLowerCase()}</span>
            <span className="text-stone-400"> (budget: {data.mealBudget} kcal)</span>
          </p>
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {isLoading && (
          <div className="flex items-center justify-center py-10">
            <p className="text-sm text-stone-400">Finding recipes for you...</p>
          </div>
        )}

        {error && (
          <div className="py-8 text-center text-red-500 text-sm">
            Failed to load recommendations.
          </div>
        )}

        {data && data.recommendations.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-sm text-stone-500">No matching recipes found.</p>
            <Link to="/" className="text-xs text-amber-600 mt-1 inline-block hover:underline">
              Browse all recipes
            </Link>
          </div>
        )}

        {data && data.recommendations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.recommendations.map((rec: RecommendedRecipe) => (
              <div key={rec.id} className="group border border-stone-100 p-4 transition-colors relative flex flex-col justify-between">
                <div>
                  {/* Title + veg badge */}
                  <div className="flex items-start justify-between gap-2 mb-2 pr-6">
                    <Link to={`/recipes/${rec.id}`} className="text-sm font-bold text-stone-800 hover:text-amber-600 transition-colors line-clamp-2 leading-tight">
                      {rec.title}
                    </Link>
                    {rec.isVegetarian && (
                      <span className="flex items-center gap-0.5 shrink-0 text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-1.5 py-0.5">
                        <Leaf size={9} /> Veg
                      </span>
                    )}
                  </div>

                  {/* Category */}
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 py-0.5 inline-block">
                    {rec.category}
                  </span>

                  {/* Macros */}
                  <div className="flex items-center gap-3 mt-3 text-[11px] text-stone-500">
                    <span className="font-bold text-stone-800">{rec.calories} kcal</span>
                    <span>{rec.protein}g P</span>
                    <span>{rec.carbohydrates}g C</span>
                    <span>{rec.fat}g F</span>
                  </div>

                  {/* Reason */}
                  <p className={`mt-2 text-[11px] font-semibold italic line-clamp-2 ${
                    rec.status === "danger"
                      ? "text-red-600"
                      : rec.status === "warning"
                      ? "text-amber-600"
                      : "text-emerald-600"
                  }`}>{rec.reason}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <Link to={`/recipes/${rec.id}`} className="text-[11px] font-semibold text-stone-500 hover:text-amber-600 transition-colors flex items-center gap-1">
                    View Recipe <ChevronRight size={11} />
                  </Link>
                  <button
                    onClick={() => handleAddRecipe(rec.id)}
                    disabled={addingId !== null}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    {addingId === rec.id ? (
                      <>
                        <span className="block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus size={12} /> Add to Plan
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
