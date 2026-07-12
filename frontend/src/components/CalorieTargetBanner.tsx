import React from "react";
import { NutritionTargets } from "../types";
import { Flame, Target, TrendingDown, TrendingUp } from "lucide-react";

interface CalorieTargetBannerProps {
  targets: NutritionTargets;
  goal: string;
}

const GOAL_META: Record<string, { label: string; icon: React.ReactNode; color: string; description: string }> = {
  MAINTAIN: {
    label: "Maintain",
    icon: <Target size={14} />,
    color: "text-amber-700 bg-amber-50 border-amber-200",
    description: "Eat at your TDEE to maintain current weight",
  },
  LOSE: {
    label: "Lose Weight",
    icon: <TrendingDown size={14} />,
    color: "text-blue-700 bg-blue-50 border-blue-200",
    description: "500 kcal deficit below TDEE to lose ~0.5 kg/week",
  },
  GAIN: {
    label: "Gain Weight",
    icon: <TrendingUp size={14} />,
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
    description: "300 kcal surplus above TDEE to gain lean mass",
  },
};

export const CalorieTargetBanner: React.FC<CalorieTargetBannerProps> = ({ targets, goal }) => {
  const meta = GOAL_META[goal] ?? GOAL_META.MAINTAIN;

  const stats = [
    { label: "BMR",            value: targets.bmr,          unit: "kcal",  tip: "Basal Metabolic Rate — calories at rest" },
    { label: "TDEE",           value: targets.tdee,         unit: "kcal",  tip: "Total Daily Energy Expenditure" },
    { label: "Daily Target",   value: targets.goalCalories, unit: "kcal",  tip: "Your goal-adjusted calorie target" },
    { label: "Protein",        value: targets.targetProtein,unit: "g/day", tip: "~1.6g per kg body weight" },
    { label: "Carbohydrates",  value: targets.targetCarbs,  unit: "g/day", tip: "Remaining after protein + fat" },
    { label: "Fat",            value: targets.targetFat,    unit: "g/day", tip: "~30% of daily calories" },
    { label: "Fiber",          value: targets.targetFiber,  unit: "g/day", tip: "Daily recommended intake" },
  ];

  return (
    <div className="bg-white border border-stone-200 mb-6">
      {/* Goal badge */}
      <div className={`flex items-center gap-2 px-5 py-3 border-b ${meta.color}`}>
        {meta.icon}
        <span className="text-xs font-bold uppercase tracking-wider">{meta.label}</span>
        <span className="text-xs text-stone-500 ml-1">— {meta.description}</span>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-x divide-stone-100">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-4 text-center" title={s.tip}>
            <div className="flex items-center justify-center gap-1 mb-1">
              {s.label === "Daily Target" && <Flame size={12} className="text-amber-500" />}
              <p className="text-xl font-bold text-stone-800">{s.value}</p>
            </div>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">{s.unit}</p>
            <p className="text-[11px] font-medium text-stone-600 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
