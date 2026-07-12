import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod" ;
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { Recipe } from "../types";
import { Plus, Trash2, ArrowLeft, Save, Leaf } from "lucide-react";

// Form Validation Schema
const recipeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  prepTime: z.number({ coerce: true }).int().nonnegative("Prep time must be a positive number"),
  cookTime: z.number({ coerce: true }).int().nonnegative("Cook time must be a positive number"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  servings: z.number({ coerce: true }).int().positive("Servings must be at least 1"),
  category: z.string().min(1, "Category is required"),
  instructions: z.string().min(1, "Instructions are required"),
  isVegetarian: z.boolean().default(false),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1, "Ingredient name is required"),
        quantity: z.number({ coerce: true }).positive("Quantity must be positive"),
        unit: z.string().min(1, "Unit is required"),
      })
    )
    .min(1, "At least one ingredient is required"),
  nutrition: z.object({
    calories: z.number({ coerce: true }).int().nonnegative("Calories must be >= 0"),
    protein: z.number({ coerce: true }).int().nonnegative("Protein must be >= 0"),
    carbohydrates: z.number({ coerce: true }).int().nonnegative("Carbs must be >= 0"),
    fat: z.number({ coerce: true }).int().nonnegative("Fat must be >= 0"),
    fiber: z.number({ coerce: true }).int().nonnegative("Fiber must be >= 0"),
    sugar: z.number({ coerce: true }).int().nonnegative("Sugar must be >= 0"),
  }),
});

type RecipeFormInput = z.infer<typeof recipeSchema>;

export const RecipeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loadingRecipe, setLoadingRecipe] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RecipeFormInput>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: "",
      description: "",
      prepTime: 10,
      cookTime: 10,
      difficulty: "EASY",
      servings: 2,
      category: "Dinner",
      instructions: "",
      isVegetarian: false,
      ingredients: [{ name: "", quantity: 1, unit: "pcs" }],
      nutrition: { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0, sugar: 0 },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "ingredients",
  });

  // Fetch recipe data in edit mode
  useEffect(() => {
    if (isEditMode && id) {
      const fetchRecipe = async () => {
        try {
          const response = await api.get<Recipe>(`/recipes/${id}`);
          const recipe = response.data;

          // Check if current user is owner
          if (user && recipe.authorId !== user.id) {
            navigate("/", { replace: true });
            return;
          }

          // Prepopulate form fields
          reset({
            title: recipe.title,
            description: recipe.description,
            prepTime: recipe.prepTime,
            cookTime: recipe.cookTime,
            difficulty: recipe.difficulty,
            servings: recipe.servings,
            category: recipe.category,
            instructions: recipe.instructions,
            isVegetarian: recipe.isVegetarian ?? false,
            ingredients: recipe.ingredients?.map((ing) => ({
              name: ing.name,
              quantity: ing.quantity,
              unit: ing.unit,
            })) || [],
            nutrition: recipe.nutrition
              ? {
                  calories: recipe.nutrition.calories,
                  protein: recipe.nutrition.protein,
                  carbohydrates: recipe.nutrition.carbohydrates,
                  fat: recipe.nutrition.fat,
                  fiber: recipe.nutrition.fiber,
                  sugar: recipe.nutrition.sugar,
                }
              : { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0, sugar: 0 },
          });

        } catch (err: any) {
          console.error("Error loading recipe:", err);
          setError("Failed to load recipe details.");
        } finally {
          setLoadingRecipe(false);
        }
      };

      fetchRecipe();
    }
  }, [id, isEditMode, reset, user, navigate]);

  const onSubmit = async (data: RecipeFormInput) => {
    setError(null);
    try {
      if (isEditMode) {
        await api.put(`/recipes/${id}`, data);
        navigate(`/recipes/${id}`);
      } else {
        const response = await api.post<Recipe>("/recipes", data);
        navigate(`/recipes/${response.data.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred while saving the recipe.");
    }
  };

  const categories = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack", "Salad", "Soup", "Drink"];

  if (loadingRecipe) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p className="text-stone-500 text-sm">Loading recipe details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
          title="Go Back"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-3xl font-bold font-display text-stone-800">
            {isEditMode ? "Edit Recipe" : "Add Recipe"}
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {isEditMode ? "Update your recipe details, ingredients, and nutrition profile" : "Create a new recipe and log its details"}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-none">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Core details card */}
        <div className="bg-white border border-border-warm rounded-none p-6 md:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2">
            1. Recipe Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Recipe Title
              </label>
              <input
                type="text"
                placeholder="e.g. Grandma's Lemon Pie"
                {...register("title")}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
              />
              {errors.title && (
                <p className="text-xs text-red-500 mt-1.5">{errors.title.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Description
              </label>
              <textarea
                placeholder="A short summary of the recipe, its origin, or why you love it..."
                rows={3}
                {...register("description")}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors resize-y"
              />
              {errors.description && (
                <p className="text-xs text-red-500 mt-1.5">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Category
              </label>
              <select
                {...register("category")}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Difficulty
              </label>
              <select
                {...register("difficulty")}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            {/* Vegetarian toggle */}
            <div className="flex items-center gap-3 py-2 px-3 border border-stone-200 bg-stone-50/50">
              <Leaf size={16} className="text-emerald-600 flex-shrink-0" />
              <label htmlFor="isVegetarian" className="text-sm text-stone-700 cursor-pointer flex-1 select-none">
                This is a <span className="font-semibold text-emerald-700">vegetarian</span> recipe (no meat or seafood)
              </label>
              <input
                id="isVegetarian"
                type="checkbox"
                {...register("isVegetarian")}
                className="w-4 h-4 border-stone-300 text-emerald-600 accent-emerald-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-4 md:col-span-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Prep Time (min)
                </label>
                <input
                  type="number"
                  {...register("prepTime")}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                />
                {errors.prepTime && (
                  <p className="text-xs text-red-500 mt-1.5">{errors.prepTime.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Cook Time (min)
                </label>
                <input
                  type="number"
                  {...register("cookTime")}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                />
                {errors.cookTime && (
                  <p className="text-xs text-red-500 mt-1.5">{errors.cookTime.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Servings
                </label>
                <input
                  type="number"
                  {...register("servings")}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                />
                {errors.servings && (
                  <p className="text-xs text-red-500 mt-1.5">{errors.servings.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Ingredients section */}
        <div className="bg-white border border-border-warm rounded-none p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-brand">
              2. Ingredients
            </h2>
            <button
              type="button"
              onClick={() => append({ name: "", quantity: 1, unit: "g" })}
              className="flex items-center gap-1.5 text-xs font-bold text-amber-brand hover:text-amber-brand-dark transition-colors uppercase tracking-wider"
            >
              <Plus size={14} /> Add Ingredient
            </button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="e.g. All-Purpose Flour"
                    {...register(`ingredients.${index}.name` as const)}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                  />
                  {errors.ingredients?.[index]?.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.ingredients[index]?.name?.message}</p>
                  )}
                </div>

                <div className="w-24">
                  <input
                    type="number"
                    step="any"
                    placeholder="Qty"
                    {...register(`ingredients.${index}.quantity` as const)}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                  />
                  {errors.ingredients?.[index]?.quantity && (
                    <p className="text-xs text-red-500 mt-1">{errors.ingredients[index]?.quantity?.message}</p>
                  )}
                </div>

                <div className="w-24">
                  <input
                    type="text"
                    placeholder="Unit (e.g. g)"
                    {...register(`ingredients.${index}.unit` as const)}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors"
                  />
                  {errors.ingredients?.[index]?.unit && (
                    <p className="text-xs text-red-500 mt-1">{errors.ingredients[index]?.unit?.message}</p>
                  )}
                </div>

                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="p-2.5 text-stone-400 hover:text-red-600 border border-stone-200 hover:border-red-200 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {errors.ingredients?.root && (
              <p className="text-xs text-red-500 mt-1">{errors.ingredients.root.message}</p>
            )}
          </div>
        </div>

        {/* Nutrition values */}
        <div className="bg-white border border-border-warm rounded-none p-6 md:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2">
            3. Nutrition (Per Serving)
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Calories (kcal)</label>
              <input
                type="number"
                {...register("nutrition.calories")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.calories && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.calories.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Protein (g)</label>
              <input
                type="number"
                {...register("nutrition.protein")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.protein && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.protein.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Carbs (g)</label>
              <input
                type="number"
                {...register("nutrition.carbohydrates")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.carbohydrates && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.carbohydrates.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Fat (g)</label>
              <input
                type="number"
                {...register("nutrition.fat")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.fat && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.fat.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Fiber (g)</label>
              <input
                type="number"
                {...register("nutrition.fiber")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.fiber && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.fiber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Sugar (g)</label>
              <input
                type="number"
                {...register("nutrition.sugar")}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white"
              />
              {errors.nutrition?.sugar && (
                <p className="text-[10px] text-red-500 mt-1">{errors.nutrition.sugar.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white border border-border-warm rounded-none p-6 md:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-brand border-b border-stone-100 pb-2">
            4. Preparation Instructions
          </h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Step-by-Step Directions
            </label>
            <textarea
              placeholder="Describe the steps in order, e.g.&#10;1. Heat oven to 180C.&#10;2. Mix flour and salt in a bowl..."
              rows={6}
              {...register("instructions")}
              className="w-full px-3.5 py-2 border border-stone-300 rounded-none bg-stone-50 text-sm focus:bg-white transition-colors resize-y"
            />
            {errors.instructions && (
              <p className="text-xs text-red-500 mt-1.5">{errors.instructions.message}</p>
            )}
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 border border-stone-200 hover:bg-stone-50 text-stone-700 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-amber-brand hover:bg-amber-brand-dark text-white font-semibold text-sm transition-colors flex items-center gap-2 uppercase tracking-wider disabled:opacity-50"
          >
            <Save size={16} /> {isEditMode ? "Save Changes" : "Save Recipe"}
          </button>
        </div>
      </form>
    </div>
  );
};
