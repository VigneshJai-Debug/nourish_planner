import React from "react";
import { GoalTracking } from "../types";
import { Flame, CheckCircle, Calendar, Target } from "lucide-react";

interface GoalTrackingPanelProps {
  data: GoalTracking;
}

// SVG consistency ring
function ConsistencyRing({ pct }: { pct: number }) {
  const r = 36, cx = 44, cy = 44;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div className="relative w-22 h-22" style={{ width: 88, height: 88 }}>
      <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f5f5f4" strokeWidth={10} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={pct >= 80 ? "#10b981" : pct >= 50 ? "#d97706" : "#ef4444"}
          strokeWidth={10}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-stone-800">{pct}%</span>
        <span className="text-[9px] text-stone-400 uppercase tracking-wide">weekly</span>
      </div>
    </div>
  );
}

export const GoalTrackingPanel: React.FC<GoalTrackingPanelProps> = ({ data }) => {
  const { streak, weeklyConsistency, daysWithPlan, daysOnTarget, achievements } = data;

  return (
    <div className="bg-white border border-stone-200 p-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-5">Goal Tracking</h2>

      <div className="flex flex-col sm:flex-row gap-6 mb-6">
        {/* Streak */}
        <div className="flex items-center gap-4 flex-1 p-4 bg-orange-50 border border-orange-100">
          <div className="text-4xl">🔥</div>
          <div>
            <p className="text-3xl font-extrabold text-stone-800">{streak}</p>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Day Streak</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Consecutive days on target</p>
          </div>
        </div>

        {/* Consistency ring */}
        <div className="flex items-center gap-4 flex-1 p-4 bg-stone-50 border border-stone-100">
          <ConsistencyRing pct={weeklyConsistency} />
          <div>
            <p className="text-sm font-bold text-stone-700">{daysWithPlan} / 7 days</p>
            <p className="text-xs text-stone-500">Plans logged this week</p>
            <p className="text-sm font-bold text-stone-700 mt-2">{daysOnTarget} / 7 days</p>
            <p className="text-xs text-stone-500">On calorie target</p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex-1 grid grid-cols-2 gap-3">
          <div className="p-3 border border-stone-100 text-center">
            <Flame size={16} className="mx-auto mb-1 text-orange-500" />
            <p className="text-lg font-bold text-stone-800">{streak}</p>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">Streak</p>
          </div>
          <div className="p-3 border border-stone-100 text-center">
            <Calendar size={16} className="mx-auto mb-1 text-amber-500" />
            <p className="text-lg font-bold text-stone-800">{daysWithPlan}</p>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">Days Logged</p>
          </div>
          <div className="p-3 border border-stone-100 text-center">
            <Target size={16} className="mx-auto mb-1 text-emerald-500" />
            <p className="text-lg font-bold text-stone-800">{daysOnTarget}</p>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">On Target</p>
          </div>
          <div className="p-3 border border-stone-100 text-center">
            <CheckCircle size={16} className="mx-auto mb-1 text-blue-500" />
            <p className="text-lg font-bold text-stone-800">{weeklyConsistency}%</p>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">Consistency</p>
          </div>
        </div>
      </div>

      {/* Achievement badges */}
      {achievements.length > 0 ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">Achievements</p>
          <div className="flex flex-wrap gap-2">
            {achievements.map((badge) => (
              <span
                key={badge}
                className="px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-stone-400 text-center py-3">
          Start logging meals consistently to earn achievement badges!
        </p>
      )}
    </div>
  );
};
