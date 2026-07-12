import React from "react";
import { MealPlan, NutritionTargets } from "../types";

interface NutritionProgressBarsProps {
  plan: MealPlan | null;
  targets: NutritionTargets;
}

interface BarProps {
  label:   string;
  current: number;
  target:  number;
  unit:    string;
}

function ProgressBar({ label, current, target, unit }: BarProps) {
  const pct     = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const rawPct  = target > 0 ? (current / target) * 100 : 0;
  const isOver  = rawPct > 110;
  const isOn    = rawPct >= 90 && rawPct <= 110;

  const barColor = isOver ? "bg-red-500" : isOn ? "bg-emerald-500" : "bg-amber-500";
  const statusText = isOver
    ? `+${current - target}${unit} over`
    : isOn
    ? "On target"
    : `${target - current}${unit} remaining`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold text-stone-700">{label}</span>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-stone-800 font-bold">{current}{unit}</span>
          <span className="text-stone-400">/ {target}{unit}</span>
          <span className={`font-semibold ${isOver ? "text-red-500" : isOn ? "text-emerald-600" : "text-amber-600"}`}>
            {statusText}
          </span>
        </div>
      </div>
      <div className="h-2 bg-stone-100 w-full overflow-hidden">
        <div
          className={`h-full ${barColor} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export const NutritionProgressBars: React.FC<NutritionProgressBarsProps> = ({ plan, targets }) => {
  const cal   = plan?.totalCalories      ?? 0;
  const prot  = plan?.totalProtein       ?? 0;
  const carbs = plan?.totalCarbohydrates ?? 0;
  const fat   = plan?.totalFat           ?? 0;
  const fiber = plan?.totalFiber         ?? 0;

  const bars: BarProps[] = [
    { label: "Calories",      current: cal,   target: targets.goalCalories,  unit: " kcal" },
    { label: "Protein",       current: prot,  target: targets.targetProtein, unit: "g" },
    { label: "Carbohydrates", current: carbs, target: targets.targetCarbs,   unit: "g" },
    { label: "Fat",           current: fat,   target: targets.targetFat,     unit: "g" },
    { label: "Fiber",         current: fiber, target: targets.targetFiber,   unit: "g" },
  ];

  return (
    <div className="bg-white border border-stone-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">Today's Progress</h2>
        {!plan && (
          <span className="text-xs text-stone-400 bg-stone-100 px-2 py-1">No plan logged today</span>
        )}
      </div>
      <div className="space-y-4">
        {bars.map((bar) => <ProgressBar key={bar.label} {...bar} />)}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-4 mt-5 pt-4 border-t border-stone-100">
        {[
          { color: "bg-amber-500",   label: "Under target" },
          { color: "bg-emerald-500", label: "On target (±10%)" },
          { color: "bg-red-500",     label: "Over target" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
            <span className="text-[11px] text-stone-500">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
