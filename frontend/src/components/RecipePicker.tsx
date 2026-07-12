import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import { Recipe } from "../types";
import { X, Search, Leaf } from "lucide-react";

interface RecipePickerProps {
  onSelect: (recipe: Recipe) => void;
  onClose: () => void;
}

export const RecipePicker: React.FC<RecipePickerProps> = ({ onSelect, onClose }) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Focus search input on open
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { data: recipes, isLoading } = useQuery<Recipe[]>({
    queryKey: ["picker-recipes", debouncedSearch, vegOnly],
    queryFn: async () => {
      const res = await api.get<Recipe[]>("/recipes", {
        params: {
          search: debouncedSearch || undefined,
          isVegetarian: vegOnly ? "true" : undefined,
        },
      });
      return res.data;
    },
  });

  return (
    <div
      className="fixed inset-0 bg-stone-900/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white border border-stone-200 w-full max-w-xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-100">
          <h3 className="font-bold text-stone-800 text-base">Add Recipe</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search + veg toggle */}
        <div className="p-4 border-b border-stone-100 space-y-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes..."
              className="w-full pl-9 pr-4 py-2 border border-stone-200 bg-stone-50 text-sm focus:bg-white transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
              vegOnly
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "border-stone-200 text-stone-600 hover:bg-stone-50"
            }`}
          >
            <Leaf size={12} />
            Vegetarian Only
          </button>
        </div>

        {/* Recipe list */}
        <div className="overflow-y-auto flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-stone-400">Loading recipes...</p>
            </div>
          ) : !recipes || recipes.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-stone-400">No recipes found</p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {recipes.map((recipe) => (
                <li key={recipe.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(recipe)}
                    className="w-full text-left px-4 py-3 hover:bg-stone-50 transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-stone-800 text-sm truncate">{recipe.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 py-0.5">
                          {recipe.category}
                        </span>
                        {recipe.isVegetarian ? (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5">
                            <Leaf size={8} /> Veg
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-1.5 py-0.5">
                            Non-Veg
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-stone-600 shrink-0">
                      {recipe.nutrition?.calories ?? "—"} kcal
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
