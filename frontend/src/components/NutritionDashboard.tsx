import React from "react";
import { MealPlan, MealType, MEAL_TYPE_LABELS } from "../types";

interface NutritionDashboardProps {
  plan: MealPlan;
}

// ─── SVG Donut Chart ──────────────────────────────────────────────────────────

interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

const MEAL_COLORS: Record<MealType, string> = {
  BREAKFAST: "#d97706", // amber
  LUNCH:     "#059669", // emerald
  DINNER:    "#7c3aed", // violet
  SNACK:     "#db2777", // pink
};

function DonutChart({ slices }: { slices: DonutSlice[] }) {
  const total = slices.reduce((s, sl) => s + sl.value, 0);
  if (total === 0) {
    return (
      <div className="flex items-center justify-center w-40 h-40 mx-auto">
        <div className="w-28 h-28 rounded-full border-8 border-stone-100 flex items-center justify-center">
          <span className="text-xs text-stone-400 text-center">No data</span>
        </div>
      </div>
    );
  }

  const cx = 80, cy = 80, r = 55, strokeW = 22;
  const circ = 2 * Math.PI * r;
  let cumulativeFraction = 0;

  const paths = slices
    .filter((sl) => sl.value > 0)
    .map((sl) => {
      const fraction = sl.value / total;
      const offset = circ * (1 - cumulativeFraction);
      cumulativeFraction += fraction;
      return {
        ...sl,
        dasharray: `${fraction * circ} ${circ}`,
        dashoffset: offset,
      };
    });

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        {/* Track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f5f5f4" strokeWidth={strokeW} />
        {paths.map((p, i) => (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={p.color}
            strokeWidth={strokeW}
            strokeDasharray={p.dasharray}
            strokeDashoffset={p.dashoffset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      {/* Centre label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-stone-800">{total}</span>
        <span className="text-[10px] text-stone-500 uppercase tracking-wide">kcal</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export const NutritionDashboard: React.FC<NutritionDashboardProps> = ({ plan }) => {
  const macros = [
    { label: "Calories",    value: plan.totalCalories,      unit: "kcal", color: "bg-amber-500" },
    { label: "Protein",     value: plan.totalProtein,        unit: "g",    color: "bg-blue-500" },
    { label: "Carbs",       value: plan.totalCarbohydrates,  unit: "g",    color: "bg-emerald-500" },
    { label: "Fat",         value: plan.totalFat,            unit: "g",    color: "bg-orange-500" },
    { label: "Fiber",       value: plan.totalFiber,          unit: "g",    color: "bg-violet-500" },
  ];

  // Build calorie slices by meal type
  const mealTypeCalories: Record<MealType, number> = {
    BREAKFAST: 0, LUNCH: 0, DINNER: 0, SNACK: 0,
  };
  for (const item of plan.items) {
    const cal = item.recipe.nutrition?.calories ?? 0;
    mealTypeCalories[item.mealType as MealType] += cal;
  }

  const donutSlices: DonutSlice[] = (Object.keys(mealTypeCalories) as MealType[])
    .filter((mt) => mealTypeCalories[mt] > 0)
    .map((mt) => ({
      label: MEAL_TYPE_LABELS[mt],
      value: mealTypeCalories[mt],
      color: MEAL_COLORS[mt],
    }));

  return (
    <div className="bg-white border border-stone-200 p-6 mb-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-5">
        Nutrition Summary
      </h2>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Macro stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 flex-1 w-full">
          {macros.map((m) => (
            <div key={m.label} className="border border-stone-100 p-3 bg-stone-50/50">
              <div className={`w-6 h-1 ${m.color} mb-2`} />
              <p className="text-xl font-bold text-stone-800">{m.value}</p>
              <p className="text-[10px] text-stone-500 uppercase tracking-wider">{m.unit}</p>
              <p className="text-xs text-stone-600 mt-0.5 font-medium">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Donut chart + legend */}
        <div className="flex-shrink-0 flex flex-col items-center gap-4">
          <DonutChart slices={donutSlices} />
          <div className="space-y-1.5">
            {(Object.keys(MEAL_COLORS) as MealType[]).map((mt) => (
              <div key={mt} className="flex items-center gap-2 text-xs text-stone-600">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: MEAL_COLORS[mt] }} />
                <span className="font-medium w-20">{MEAL_TYPE_LABELS[mt]}</span>
                <span className="text-stone-400">{mealTypeCalories[mt]} kcal</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
