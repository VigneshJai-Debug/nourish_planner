import React from "react";
import { WeeklyDay } from "../types";

interface WeeklyCalorieChartProps {
  days: WeeklyDay[];
  goalCalories: number;
}

function shortDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
}

export const WeeklyCalorieChart: React.FC<WeeklyCalorieChartProps> = ({ days, goalCalories }) => {
  const maxCal = Math.max(...days.map((d) => d.calories), goalCalories, 1);
  const chartH = 160;
  const barW   = 36;
  const gap    = 14;
  const totalW = days.length * (barW + gap) - gap;
  const goalY  = chartH - Math.round((goalCalories / maxCal) * chartH);

  return (
    <div className="bg-white border border-stone-200 p-6 mb-4">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">Daily Calorie Trend</h2>
        <div className="flex items-center gap-2 text-[11px]">
          <div className="w-6 h-0.5 border-t-2 border-dashed border-amber-500" />
          <span className="text-stone-400">Goal ({goalCalories} kcal)</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${totalW + 20} ${chartH + 50}`}
          className="w-full"
          style={{ minWidth: `${totalW + 20}px` }}
        >
          {/* Goal line */}
          <line
            x1={0} y1={goalY}
            x2={totalW + 20} y2={goalY}
            stroke="#d97706"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            opacity={0.7}
          />

          {days.map((day, i) => {
            const x   = i * (barW + gap) + 10;
            const barH = day.calories > 0 ? Math.round((day.calories / maxCal) * chartH) : 2;
            const y   = chartH - barH;
            const isOver = day.calories > goalCalories * 1.1;
            const isOn   = day.calories >= goalCalories * 0.9 && day.calories <= goalCalories * 1.1;
            const fill   = !day.hasPlan ? "#e7e5e4" : isOver ? "#ef4444" : isOn ? "#10b981" : "#d97706";

            return (
              <g key={day.date}>
                {/* Bar */}
                <rect
                  x={x} y={y}
                  width={barW} height={Math.max(barH, 2)}
                  fill={fill}
                  rx={2}
                />
                {/* Calorie label above bar */}
                {day.calories > 0 && (
                  <text
                    x={x + barW / 2} y={y - 5}
                    textAnchor="middle"
                    fontSize={9}
                    fill="#78716c"
                    fontWeight="600"
                  >
                    {day.calories}
                  </text>
                )}
                {/* Date label below */}
                <text
                  x={x + barW / 2} y={chartH + 18}
                  textAnchor="middle"
                  fontSize={9}
                  fill="#a8a29e"
                >
                  {shortDate(day.date)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Color legend */}
      <div className="flex items-center gap-4 mt-3">
        {[
          { color: "bg-amber-500",   label: "Under target" },
          { color: "bg-emerald-500", label: "On target" },
          { color: "bg-red-500",     label: "Over target" },
          { color: "bg-stone-200",   label: "No data" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
            <span className="text-[11px] text-stone-400">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
