import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { MealPlan } from "../types";
import { History, Eye, Copy, Trash2, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const MealHistory: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [duplicateDate, setDuplicateDate] = useState<string>("");
  const [apiError, setApiError] = useState<string | null>(null);

  const { data: plans, isLoading, error } = useQuery<MealPlan[]>({
    queryKey: ["meal-plans-history"],
    queryFn: async () => {
      const res = await api.get<MealPlan[]>("/meal-plans");
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/meal-plans/${id}`),
    onSuccess: () => {
      setApiError(null);
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ["meal-plans-history"] });
      queryClient.invalidateQueries({ queryKey: ["meal-plan"] });
    },
    onError: (err: any) => setApiError(err?.message || "Failed to delete plan"),
  });

  const duplicateMutation = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      api.post(`/meal-plans/${id}/duplicate`, { date }),
    onSuccess: () => {
      setApiError(null);
      setDuplicateId(null);
      setDuplicateDate("");
      queryClient.invalidateQueries({ queryKey: ["meal-plans-history"] });
      queryClient.invalidateQueries({ queryKey: ["meal-plan"] });
    },
    onError: (err: any) => setApiError(err?.message || "Failed to duplicate plan"),
  });

  const handleView = (date: string) => {
    navigate(`/meal-planner?date=${date}`);
  };

  const handleDuplicate = () => {
    if (!duplicateId || !duplicateDate) return;
    duplicateMutation.mutate({ id: duplicateId, date: duplicateDate });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 border-b border-stone-200 pb-5">
        <History size={24} className="text-amber-600" />
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Meal History</h1>
          <p className="text-sm text-stone-500">View and manage your past meal plans</p>
        </div>
      </div>

      {apiError && (
        <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm">
          {apiError}
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <p className="text-stone-400 text-sm">Loading history...</p>
        </div>
      )}

      {error && (
        <div className="py-12 text-center text-red-500 text-sm">
          Failed to load meal history.
        </div>
      )}

      {!isLoading && !error && plans && plans.length === 0 && (
        <div className="bg-white border border-stone-200 p-12 text-center">
          <CalendarDays size={48} className="text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-stone-800">No Meal Plans Yet</h3>
          <p className="text-sm text-stone-500 mt-2">Head to the Meal Planner to create your first plan.</p>
        </div>
      )}

      {!isLoading && !error && plans && plans.length > 0 && (
        <div className="bg-white border border-stone-200">
          {/* Table header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-stone-100 bg-stone-50">
            <span className="col-span-4 text-[10px] font-bold uppercase tracking-wider text-stone-500">Date</span>
            <span className="col-span-2 text-[10px] font-bold uppercase tracking-wider text-stone-500 text-right">Calories</span>
            <span className="col-span-2 text-[10px] font-bold uppercase tracking-wider text-stone-500 text-right">Recipes</span>
            <span className="col-span-4 text-[10px] font-bold uppercase tracking-wider text-stone-500 text-right">Actions</span>
          </div>

          {/* Table rows */}
          <ul className="divide-y divide-stone-100">
            {plans.map((plan) => (
              <li key={plan.id} className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-stone-50/50 transition-colors">
                <div className="col-span-4 flex items-center gap-2">
                  <CalendarDays size={14} className="text-stone-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-stone-800">{formatDate(plan.date)}</p>
                    <p className="text-[10px] text-stone-400">{plan.date}</p>
                  </div>
                </div>
                <p className="col-span-2 text-sm font-bold text-amber-600 text-right">
                  {plan.totalCalories} <span className="text-xs font-normal text-stone-400">kcal</span>
                </p>
                <p className="col-span-2 text-sm text-stone-600 text-right">
                  {plan.items.length}
                </p>
                <div className="col-span-4 flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleView(plan.date)}
                    title="View Plan"
                    className="flex items-center gap-1 px-2.5 py-1.5 border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold transition-colors"
                  >
                    <Eye size={12} /> View
                  </button>
                  <button
                    onClick={() => { setDuplicateId(plan.id); setDuplicateDate(""); }}
                    title="Duplicate Plan"
                    className="flex items-center gap-1 px-2.5 py-1.5 border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold transition-colors"
                  >
                    <Copy size={12} /> Duplicate
                  </button>
                  <button
                    onClick={() => setDeleteId(plan.id)}
                    title="Delete Plan"
                    className="flex items-center gap-1 px-2.5 py-1.5 border border-red-200 text-red-500 hover:bg-red-50 text-xs font-semibold transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-stone-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-stone-200 p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2 mb-3">
              <Trash2 size={20} className="text-red-500" /> Delete Plan
            </h3>
            <p className="text-stone-500 text-sm mb-6">
              This will permanently delete the plan and all its meal items.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Modal */}
      {duplicateId && (
        <div className="fixed inset-0 bg-stone-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-stone-200 p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2 mb-3">
              <Copy size={20} className="text-amber-600" /> Duplicate Plan
            </h3>
            <p className="text-stone-500 text-sm mb-4">
              Copy this plan to a new date. All recipes will be duplicated.
            </p>
            <div className="mb-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Target Date
              </label>
              <input
                type="date"
                value={duplicateDate}
                onChange={(e) => setDuplicateDate(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDuplicateId(null)}
                className="px-4 py-2 border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDuplicate}
                disabled={!duplicateDate || duplicateMutation.isPending}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                Duplicate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
