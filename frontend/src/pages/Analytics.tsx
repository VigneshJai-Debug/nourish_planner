import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import { WeeklyAnalytics, GoalTracking } from "../types";
import { WeeklyCalorieChart } from "../components/WeeklyCalorieChart";
import { GoalTrackingPanel } from "../components/GoalTrackingPanel";
import { BarChart2 } from "lucide-react";

export const Analytics: React.FC = () => {
  const { data: weekly, isLoading: weeklyLoading, error: weeklyError } = useQuery<WeeklyAnalytics>({
    queryKey: ["analytics-weekly"],
    queryFn: async () => {
      const res = await api.get<WeeklyAnalytics>("/analytics/weekly");
      return res.data;
    },
  });

  const { data: goals, isLoading: goalsLoading } = useQuery<GoalTracking>({
    queryKey: ["analytics-goals"],
    queryFn: async () => {
      const res = await api.get<GoalTracking>("/analytics/goals");
      return res.data;
    },
  });

  const isLoading = weeklyLoading || goalsLoading;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 border-b border-stone-200 pb-5">
        <BarChart2 size={24} className="text-amber-600" />
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Weekly Analytics</h1>
          <p className="text-stone-500 text-sm">Track your nutrition trends, streaks, and goal consistency</p>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <p className="text-stone-400 text-sm">Loading analytics...</p>
        </div>
      )}

      {weeklyError && (
        <div className="py-12 text-center text-red-500 text-sm">
          Failed to load analytics data.
        </div>
      )}

      {weekly && goals && (
        <>
          {/* Calorie trend chart */}
          <WeeklyCalorieChart days={weekly.days} goalCalories={goals.goalCalories} />

          {/* 7-day average stats */}
          <div className="bg-white border border-stone-200 p-6 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-4">
              7-Day Averages
              <span className="ml-2 font-normal text-stone-400 text-xs">(logged days only)</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {[
                { label: "Calories",      value: weekly.averages.calories,      unit: "kcal",  color: "text-amber-600"   },
                { label: "Protein",       value: weekly.averages.protein,        unit: "g",     color: "text-blue-600"    },
                { label: "Carbohydrates", value: weekly.averages.carbohydrates,  unit: "g",     color: "text-violet-600"  },
                { label: "Fat",           value: weekly.averages.fat,            unit: "g",     color: "text-orange-600"  },
                { label: "Fiber",         value: weekly.averages.fiber,          unit: "g",     color: "text-emerald-600" },
              ].map((m) => (
                <div key={m.label} className="border border-stone-100 p-4 text-center">
                  <p className={`text-2xl font-extrabold ${m.color}`}>{m.value}</p>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wide">{m.unit}</p>
                  <p className="text-xs font-medium text-stone-600 mt-1">{m.label}</p>
                </div>
              ))}
            </div>

            {/* Logged days info */}
            <p className="text-xs text-stone-400 mt-4 text-right">
              Based on <span className="font-semibold text-stone-600">{weekly.loggedDaysCount}</span> of 7 days logged
            </p>
          </div>

          {/* Macronutrient distribution: stacked bar per day */}
          <div className="bg-white border border-stone-200 p-6 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-4">Macronutrient Distribution</h2>
            <div className="space-y-3">
              {weekly.days.map((day) => {
                const total = day.protein * 4 + day.carbohydrates * 4 + day.fat * 9 || 1;
                const pPct = Math.round((day.protein * 4 / total) * 100);
                const cPct = Math.round((day.carbohydrates * 4 / total) * 100);
                const fPct = 100 - pPct - cPct;
                const label = new Date(day.date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });

                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-[11px] text-stone-400 w-14 shrink-0 text-right">{label}</span>
                    {day.hasPlan ? (
                      <div className="flex-1 flex h-5 overflow-hidden">
                        <div className="bg-blue-400 transition-all" style={{ width: `${pPct}%` }} title={`Protein ${pPct}%`} />
                        <div className="bg-violet-400 transition-all" style={{ width: `${cPct}%` }} title={`Carbs ${cPct}%`} />
                        <div className="bg-orange-400 transition-all" style={{ width: `${fPct}%` }} title={`Fat ${fPct}%`} />
                      </div>
                    ) : (
                      <div className="flex-1 h-5 bg-stone-100 flex items-center px-2">
                        <span className="text-[10px] text-stone-400">No data</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div className="flex gap-4 mt-4">
              {[
                { color: "bg-blue-400",   label: "Protein" },
                { color: "bg-violet-400", label: "Carbs" },
                { color: "bg-orange-400", label: "Fat" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
                  <span className="text-[11px] text-stone-400">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Goal tracking */}
          <GoalTrackingPanel data={goals} />
        </>
      )}
    </div>
  );
};
