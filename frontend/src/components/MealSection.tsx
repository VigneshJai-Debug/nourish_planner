import React, { useState } from "react";
import { MealItem, MealType, MEAL_TYPE_LABELS, Recipe } from "../types";
import { Plus, X, ChevronDown } from "lucide-react";
import { RecipePicker } from "./RecipePicker";

interface MealSectionProps {
  mealType: MealType;
  items: MealItem[];
  icon: React.ReactNode;
  color: string;
  onAddItem: (recipe: Recipe, mealType: MealType) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onChangeMealType: (itemId: string, newMealType: MealType) => Promise<void>;
}

const ALL_MEAL_TYPES: MealType[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];

export const MealSection: React.FC<MealSectionProps> = ({
  mealType,
  items,
  icon,
  color,
  onAddItem,
  onRemoveItem,
  onChangeMealType,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);

  const sectionCalories = items.reduce(
    (sum, item) => sum + (item.recipe.nutrition?.calories ?? 0),
    0
  );

  const handleAddRecipe = async (recipe: Recipe) => {
    setShowPicker(false);
    await onAddItem(recipe, mealType);
  };

  const handleRemove = async (itemId: string) => {
    setLoadingItemId(itemId);
    await onRemoveItem(itemId);
    setLoadingItemId(null);
  };

  const handleChangeMealType = async (itemId: string, newType: MealType) => {
    setLoadingItemId(itemId);
    await onChangeMealType(itemId, newType);
    setLoadingItemId(null);
  };

  return (
    <>
      <div className="bg-white border border-stone-200">
        {/* Section header */}
        <div className={`flex items-center justify-between px-4 py-3 border-b border-stone-100 ${color}`}>
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-bold text-sm uppercase tracking-wider">{MEAL_TYPE_LABELS[mealType]}</h3>
          </div>
          <span className="text-xs font-semibold text-stone-500">
            {sectionCalories} kcal
          </span>
        </div>

        {/* Item list */}
        <div className="divide-y divide-stone-50">
          {items.length === 0 && (
            <p className="text-xs text-stone-400 px-4 py-3 text-center">
              No recipes added yet
            </p>
          )}

          {items.map((item) => {
            const n = item.recipe.nutrition;
            const isLoading = loadingItemId === item.id;

            return (
              <div
                key={item.id}
                className={`px-4 py-3 flex items-start gap-3 transition-opacity ${isLoading ? "opacity-40 pointer-events-none" : ""}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-stone-800 text-sm truncate">{item.recipe.title}</p>
                  {n && (
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-stone-500 flex-wrap">
                      <span><span className="font-semibold text-stone-700">{n.calories}</span> kcal</span>
                      <span><span className="font-semibold text-blue-600">{n.protein}g</span> protein</span>
                      <span><span className="font-semibold text-emerald-600">{n.carbohydrates}g</span> carbs</span>
                      <span><span className="font-semibold text-orange-600">{n.fat}g</span> fat</span>
                    </div>
                  )}
                </div>

                {/* Meal type dropdown */}
                <div className="relative shrink-0">
                  <select
                    value={item.mealType}
                    onChange={(e) => handleChangeMealType(item.id, e.target.value as MealType)}
                    className="text-[10px] font-bold uppercase tracking-wider border border-stone-200 bg-stone-50 pr-5 pl-2 py-1 appearance-none cursor-pointer focus:outline-none focus:border-amber-600"
                    aria-label="Change meal type"
                  >
                    {ALL_MEAL_TYPES.map((mt) => (
                      <option key={mt} value={mt}>{MEAL_TYPE_LABELS[mt]}</option>
                    ))}
                  </select>
                  <ChevronDown size={10} className="absolute right-1 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                </div>

                {/* Remove button */}
                <button
                  onClick={() => handleRemove(item.id)}
                  className="shrink-0 p-1 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors border border-transparent hover:border-red-100"
                  title="Remove from meal"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add Recipe button */}
        <div className="p-3 border-t border-stone-100">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-stone-300 text-stone-500 text-xs font-semibold uppercase tracking-wider hover:border-amber-600 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Plus size={14} /> Add Recipe
          </button>
        </div>
      </div>

      {showPicker && (
        <RecipePicker
          onSelect={handleAddRecipe}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  );
};
