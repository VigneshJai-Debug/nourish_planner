import React from "react";
import { Recipe, DIFFICULTY_LABELS } from "../types";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { Heart, Eye, Edit, Trash2, Clock, Flame, Leaf } from "lucide-react";

interface RecipeCardProps {
  recipe: Recipe;
  isFavorited: boolean;
  onToggleFavorite: (recipeId: string) => void;
  onDelete: (recipeId: string) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  isFavorited,
  onToggleFavorite,
  onDelete,
}) => {
  const { user } = useAuth();
  const isOwner = user && recipe.authorId === user.id;

  const calories = recipe.nutrition?.calories ?? null;

  return (
    <div className="bg-white border border-border-warm rounded-none flex flex-col justify-between h-full transition-colors hover:border-amber-brand/50">
      {/* Recipe Info */}
      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-brand-light text-amber-brand-dark px-2 py-0.5 rounded-none">
            {recipe.category}
          </span>
          <div className="flex items-center gap-2">
            {recipe.isVegetarian ? (
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5">
                <Leaf size={10} /> Veg
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-1.5 py-0.5">
                Non-Veg
              </span>
            )}
            <span className="text-xs text-stone-500 font-medium">{DIFFICULTY_LABELS[recipe.difficulty]}</span>
          </div>
        </div>

        <Link to={`/recipes/${recipe.id}`} className="block group">
          <h3 className="text-lg font-bold font-display text-stone-800 group-hover:text-amber-brand line-clamp-1 transition-colors">
            {recipe.title}
          </h3>
        </Link>

        <p className="text-stone-500 text-xs mt-2 line-clamp-2 min-h-[2rem]">
          {recipe.description}
        </p>

        {/* Specs */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-stone-100 text-stone-600">
          <div className="flex items-center gap-1.5 text-xs">
            <Clock size={14} className="text-stone-400" />
            <span>{recipe.prepTime} mins</span>
          </div>
          {calories !== null && (
            <div className="flex items-center gap-1.5 text-xs">
              <Flame size={14} className="text-stone-400" />
              <span>{calories} kcal</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="border-t border-border-warm flex items-center justify-between p-3.5 bg-stone-50/50">
        <div className="flex items-center gap-2">
          {/* Favorite button */}
          {user && (
            <button
              onClick={() => onToggleFavorite(recipe.id)}
              title={isFavorited ? "Remove from Favorites" : "Add to Favorites"}
              className={`p-1.5 border transition-colors ${
                isFavorited
                  ? "bg-amber-brand-light border-amber-brand-light text-amber-brand hover:bg-amber-brand-light/70"
                  : "border-stone-200 text-stone-400 hover:text-amber-brand hover:border-amber-brand"
              }`}
            >
              <Heart size={16} fill={isFavorited ? "currentColor" : "none"} />
            </button>
          )}

          {/* View Details */}
          <Link
            to={`/recipes/${recipe.id}`}
            title="View Details"
            className="p-1.5 border border-stone-200 text-stone-600 hover:text-stone-800 hover:border-stone-400 transition-colors"
          >
            <Eye size={16} />
          </Link>
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div className="flex items-center gap-1.5">
            <Link
              to={`/recipes/${recipe.id}/edit`}
              title="Edit Recipe"
              className="p-1.5 border border-stone-200 text-stone-600 hover:text-stone-800 hover:border-stone-400 transition-colors"
            >
              <Edit size={16} />
            </Link>
            <button
              onClick={() => onDelete(recipe.id)}
              title="Delete Recipe"
              className="p-1.5 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
