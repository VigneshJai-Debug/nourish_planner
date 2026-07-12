// ─── Enum value types ──────────────────────────────────────────────────────────

export type Diet = 'NON_VEG' | 'VEGETARIAN' | 'VEGAN';

export type DietaryPreference =
  | 'NONE' | 'KETO' | 'HIGH_PROTEIN' | 'GLUTEN_FREE';

export type DietaryRestriction = 'Dairy' | 'Nuts' | 'Soy' | 'Gluten' | 'Eggs' | 'Seafood';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type ActivityLevel =
  | 'SEDENTARY' | 'LIGHTLY_ACTIVE' | 'MODERATELY_ACTIVE' | 'VERY_ACTIVE' | 'EXTRA_ACTIVE';

export type Goal = 'MAINTAIN' | 'LOSE' | 'GAIN';

// ─── Display label maps ────────────────────────────────────────────────────────

export const DIET_LABELS: Record<Diet, string> = {
  NON_VEG: 'Non-Vegetarian', VEGETARIAN: 'Vegetarian', VEGAN: 'Vegan'
};

export const DIETARY_PREFERENCE_LABELS: Record<DietaryPreference, string> = {
  NONE: 'None',
  KETO: 'Keto', HIGH_PROTEIN: 'High Protein', GLUTEN_FREE: 'Gluten Free',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard',
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  BREAKFAST: 'Breakfast', LUNCH: 'Lunch', DINNER: 'Dinner', SNACK: 'Snack',
};

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: 'Male', FEMALE: 'Female', OTHER: 'Other',
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  SEDENTARY:         'Sedentary (little or no exercise)',
  LIGHTLY_ACTIVE:    'Lightly Active (light exercise 1–3 days/wk)',
  MODERATELY_ACTIVE: 'Moderately Active (moderate exercise 3–5 days/wk)',
  VERY_ACTIVE:       'Very Active (hard exercise 6–7 days/wk)',
  EXTRA_ACTIVE:      'Extra Active (very hard exercise / physical job)',
};

export const GOAL_LABELS: Record<Goal, string> = {
  MAINTAIN: 'Maintain Weight',
  LOSE:     'Lose Weight (−500 kcal/day)',
  GAIN:     'Gain Weight (+300 kcal/day)',
};

// ─── Entity interfaces ─────────────────────────────────────────────────────────

export interface User {
  id:                   string;
  name:                 string;
  email:                string;
  diet:                 Diet;
  dietaryPreference:    DietaryPreference;
  dietaryRestrictions:  DietaryRestriction[];
  age:                  number;
  gender:               Gender;
  height:               number;
  weight:               number;
  activityLevel:        ActivityLevel;
  goal:                 Goal;
}

export interface Ingredient {
  id?:      string;
  name:     string;
  quantity: number;
  unit:     string;
}

export interface Nutrition {
  id?:          string;
  calories:     number;
  protein:      number;
  carbohydrates:number;
  fat:          number;
  fiber:        number;
  sugar:        number;
}

export interface Recipe {
  id:           string;
  title:        string;
  description:  string;
  prepTime:     number;
  cookTime:     number;
  difficulty:   Difficulty;
  servings:     number;
  category:     string;
  instructions: string;
  isVegetarian: boolean;
  authorId:     string;
  author:       { name: string };
  ingredients?: Ingredient[];
  nutrition?:   Nutrition | null;
  createdAt:    string;
}

// ─── Meal Planner ──────────────────────────────────────────────────────────────

export interface MealItem {
  id:         string;
  mealPlanId: string;
  recipeId:   string;
  mealType:   MealType;
  recipe:     Recipe & { nutrition?: Nutrition | null };
}

export interface MealPlan {
  id:                 string;
  userId:             string;
  date:               string;
  totalCalories:      number;
  totalProtein:       number;
  totalCarbohydrates: number;
  totalFat:           number;
  totalFiber:         number;
  createdAt:          string;
  items:              MealItem[];
}

// ─── Phase 3 — Nutrition Targets ───────────────────────────────────────────────

export interface NutritionTargets {
  bmr:           number;
  tdee:          number;
  goalCalories:  number;
  targetProtein: number;
  targetCarbs:   number;
  targetFat:     number;
  targetFiber:   number;
}

// ─── Phase 3 — Recommendations ────────────────────────────────────────────────

export interface RecommendedRecipe {
  id:            string;
  title:         string;
  category:      string;
  isVegetarian:  boolean;
  calories:      number;
  protein:       number;
  carbohydrates: number;
  fat:           number;
  score:         number;
  reason:        string;
  status:        'success' | 'warning' | 'danger';
}

export interface RecommendationsResponse {
  mealType:          string;
  date:              string;
  remainingCalories: number;
  mealBudget:        number;
  recommendations:   RecommendedRecipe[];
}

// ─── Phase 3 — Weekly Analytics ───────────────────────────────────────────────

export interface WeeklyDay {
  date:          string;
  calories:      number;
  protein:       number;
  carbohydrates: number;
  fat:           number;
  fiber:         number;
  recipeCount:   number;
  hasPlan:       boolean;
}

export interface WeeklyAnalytics {
  days:            WeeklyDay[];
  averages:        { calories: number; protein: number; carbohydrates: number; fat: number; fiber: number };
  loggedDaysCount: number;
}

// ─── Phase 3 — Goal Tracking ──────────────────────────────────────────────────

export interface GoalTracking {
  streak:             number;
  weeklyConsistency:  number;
  daysWithPlan:       number;
  daysOnTarget:       number;
  goalCalories:       number;
  achievements:       string[];
}
