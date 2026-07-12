import React from "react";
import { MealPlan } from "../types";

interface DailyNutritionSummaryProps {
  plan: MealPlan;
}

function MacroBar({ label, value, percent, color }: {
  label: string; value: number; percent: number; color: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-baseline">
        <span className="text-xs font-semibold text-stone-600">{label}</span>
        <span className="text-xs text-stone-500">{value}g &nbsp;<span className="text-stone-400">({percent}%)</span></span>
      </div>
      <div className="h-1.5 bg-stone-100 w-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-500`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
    </div>
  );
}

export const DailyNutritionSummary: React.FC<DailyNutritionSummaryProps> = ({ plan }) => {
  const { totalCalories, totalProtein, totalCarbohydrates, totalFat, totalFiber } = plan;

  // Macro calories: protein 4 kcal/g, carbs 4 kcal/g, fat 9 kcal/g
  const proteinKcal = totalProtein * 4;
  const carbsKcal = totalCarbohydrates * 4;
  const fatKcal = totalFat * 9;
  const totalMacroKcal = proteinKcal + carbsKcal + fatKcal || 1; // avoid /0

  const pctProtein = Math.round((proteinKcal / totalMacroKcal) * 100);
  const pctCarbs = Math.round((carbsKcal / totalMacroKcal) * 100);
  const pctFat = Math.round((fatKcal / totalMacroKcal) * 100);

  // Generic recommended daily values (2000 kcal diet)
  const rdv = { calories: 2000, protein: 50, carbs: 275, fat: 78, fiber: 28 };
  const pctDailyCalories = Math.round((totalCalories / rdv.calories) * 100);

  return (
    <div className="bg-white border border-stone-200 p-6 mt-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-4">
        Today's Intake
      </h2>

      {/* Calorie progress bar */}
      <div className="mb-6 p-4 bg-amber-50 border border-amber-100">
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-sm font-bold text-stone-800">
            {totalCalories} <span className="text-stone-500 font-normal text-xs">/ {rdv.calories} kcal recommended</span>
          </span>
          <span className="text-xs font-semibold text-amber-700">{pctDailyCalories}%</span>
        </div>
        <div className="h-2 bg-amber-100 w-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${pctDailyCalories > 100 ? "bg-red-500" : "bg-amber-500"}`}
            style={{ width: `${Math.min(pctDailyCalories, 100)}%` }}
          />
        </div>
      </div>

      {/* Macro percentage breakdown */}
      <div className="space-y-3 mb-5">
        <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold mb-2">Caloric breakdown</p>
        <MacroBar label="Protein"       value={totalProtein}       percent={pctProtein} color="bg-blue-500" />
        <MacroBar label="Carbohydrates" value={totalCarbohydrates} percent={pctCarbs}   color="bg-emerald-500" />
        <MacroBar label="Fat"           value={totalFat}           percent={pctFat}     color="bg-orange-500" />
      </div>

      {/* Raw macro grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-stone-100 pt-4">
        {[
          { label: "Protein",     val: totalProtein,       rdv: rdv.protein },
          { label: "Carbs",       val: totalCarbohydrates, rdv: rdv.carbs },
          { label: "Fat",         val: totalFat,           rdv: rdv.fat },
          { label: "Fiber",       val: totalFiber,         rdv: rdv.fiber },
        ].map(({ label, val, rdv: daily }) => (
          <div key={label} className="text-center">
            <p className="text-base font-bold text-stone-800">{val}g</p>
            <p className="text-[10px] text-stone-500 uppercase tracking-wide">{label}</p>
            <p className="text-[10px] text-stone-400">of {daily}g RDV</p>
          </div>
        ))}
      </div>
    </div>
  );
};
