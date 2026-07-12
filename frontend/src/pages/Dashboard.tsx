import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { NutritionTargets, MealPlan, MealType } from "../types";
import { CalorieTargetBanner } from "../components/CalorieTargetBanner";
import { NutritionProgressBars } from "../components/NutritionProgressBars";
import { RecipeRecommendations } from "../components/RecipeRecommendations";
import { LayoutDashboard, Trash2, Sun, Salad, Moon, Apple, Download } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

const todayISO = () => new Date().toISOString().split("T")[0];

const MEAL_ICONS: Record<MealType, React.ReactNode> = {
  BREAKFAST: <Sun size={14} className="text-amber-500" />,
  LUNCH:     <Salad size={14} className="text-emerald-500" />,
  DINNER:    <Moon size={14} className="text-violet-500" />,
  SNACK:     <Apple size={14} className="text-pink-500" />,
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = todayISO();

  const { data: targets, isLoading: targetsLoading } = useQuery<NutritionTargets>({
    queryKey: ["nutrition-targets"],
    queryFn: async () => {
      const functionUrl = import.meta.env.VITE_AZURE_FUNCTION_URL;
      if (functionUrl && user) {
        // Direct call to Azure Function
        const res = await axios.post(functionUrl, {
          age: user.age,
          gender: user.gender,
          height: user.height,
          weight: user.weight,
          activityLevel: user.activityLevel,
          goal: user.goal,
        });
        return res.data;
      }
      
      // Fallback to Express
      const res = await api.get<NutritionTargets>("/nutrition/targets");
      return res.data;
    },
    enabled: !!user,
  });

  // Today's meal plan (null = not found, that's fine)
  const { data: plan, isFetching: planFetching } = useQuery<MealPlan | null>({
    queryKey: ["meal-plan", today],
    queryFn: async () => {
      try {
        const res = await api.get<MealPlan>(`/meal-plans/date/${today}`);
        return res.data;
      } catch {
        return null;
      }
    },
    retry: false,
    enabled: !!user,
  });

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => api.delete(`/meal-items/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meal-plan", today] });
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });

  const [exporting, setExporting] = React.useState(false);
  const handleExportPlan = async () => {
    if (!plan) return;
    setExporting(true);
    try {
      const res = await api.post<{ downloadUrl: string }>(`/meal-plans/${plan.id}/export`);
      if (res.data.downloadUrl) {
        window.open(res.data.downloadUrl, "_blank");
      }
    } catch (err) {
      alert("Failed to export meal plan. Make sure Azure Storage connection string is set.");
    } finally {
      setExporting(false);
    }
  };

  if (targetsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-stone-400 text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 border-b border-stone-200 pb-5">
        <LayoutDashboard size={24} className="text-amber-600" />
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Dashboard</h1>
          <p className="text-stone-500 text-sm">
            Good to see you, <span className="font-semibold text-stone-700">{user?.name}</span> — here's your personalised nutrition snapshot for today.
          </p>
        </div>
      </div>

      {/* Calorie target banner */}
      {targets && <CalorieTargetBanner targets={targets} goal={user?.goal ?? "MAINTAIN"} />}

      {/* Today's progress */}
      {targets && <NutritionProgressBars plan={plan ?? null} targets={targets} />}

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {[
          { to: "/meal-history", label: "Meal History",     color: "bg-stone-50 border-stone-200 hover:border-stone-400" },
          { to: "/analytics",   label: "Weekly Analytics", color: "bg-violet-50 border-violet-200 hover:border-violet-400" },
          { to: "/profile",     label: "Update Profile",   color: "bg-emerald-50 border-emerald-200 hover:border-emerald-400" },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`border p-4 text-center text-xs font-bold uppercase tracking-wider text-stone-700 transition-colors ${link.color}`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Smart recommendations with built-in planner */}
          <RecipeRecommendations date={today} currentPlan={plan ?? null} />
        </div>

        <div className="lg:col-span-1">
          {/* Current Meals List */}
          <div className="relative bg-white border border-stone-200">
            {planFetching && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10 transition-opacity">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Updating plan...</span>
                </div>
              </div>
            )}
            <div className="px-5 py-4 border-b border-stone-100 bg-stone-50 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-stone-600">Today's Meals</h2>
              {plan && plan.items.length > 0 && (
                <button
                  onClick={handleExportPlan}
                  disabled={exporting}
                  className="flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                  title="Export meal plan as PDF via Azure Storage"
                >
                  {exporting ? (
                    <>
                      <span className="block w-2.5 h-2.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download size={11} /> Export PDF
                    </>
                  )}
                </button>
              )}
            </div>
            
            <div className="p-4">
              {!plan || plan.items.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-6">
                  No meals planned for today yet. Add recipes from the recommendations!
                </p>
              ) : (
                <div className="space-y-3">
                  {plan.items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-3 p-3 border border-stone-100 hover:border-amber-200 transition-colors group">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          {MEAL_ICONS[item.mealType]}
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                            {item.mealType}
                          </span>
                        </div>
                        <Link to={`/recipes/${item.recipe.id}`} className="text-sm font-bold text-stone-800 hover:text-amber-600 line-clamp-1">
                          {item.recipe.title}
                        </Link>
                        <p className="text-[11px] text-stone-500 mt-1">
                          {item.recipe.nutrition?.calories} kcal • {item.recipe.nutrition?.protein}g P • {item.recipe.nutrition?.carbohydrates}g C • {item.recipe.nutrition?.fat}g F
                        </p>
                      </div>
                      <button
                        onClick={() => removeItemMutation.mutate(item.id)}
                        disabled={removeItemMutation.isPending}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors rounded disabled:opacity-50"
                        title="Remove from plan"
                      >
                        {removeItemMutation.isPending && removeItemMutation.variables === item.id ? (
                          <span className="block w-3.5 h-3.5 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
