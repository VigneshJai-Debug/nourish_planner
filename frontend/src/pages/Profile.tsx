import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldAlert, Check, Zap } from "lucide-react";
import {
  DIETARY_PREFERENCE_LABELS,
  ACTIVITY_LEVEL_LABELS,
  GOAL_LABELS,
  DIET_LABELS,
  NutritionTargets,
} from "../types";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const DIETS            = ["NON_VEG", "VEGETARIAN", "VEGAN"] as const;
const DIETARY_PREFS    = ["NONE", "KETO", "HIGH_PROTEIN", "GLUTEN_FREE"] as const;
const RESTRICTIONS     = ["Dairy", "Nuts", "Soy", "Gluten", "Eggs", "Seafood"] as const;
const GENDERS          = ["MALE", "FEMALE", "OTHER"] as const;
const ACTIVITY_LEVELS  = ["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE", "EXTRA_ACTIVE"] as const;
const GOALS            = ["MAINTAIN", "LOSE", "GAIN"] as const;

const profileSchema = z.object({
  name:                z.string().min(1, "Name is required"),
  diet:                z.enum(DIETS),
  dietaryPreference:   z.enum(DIETARY_PREFS),
  dietaryRestrictions: z.array(z.enum(RESTRICTIONS)),
  age:                 z.number({ coerce: true }).int().min(10).max(120),
  gender:              z.enum(GENDERS),
  height:              z.number({ coerce: true }).positive().max(300),
  weight:              z.number({ coerce: true }).positive().max(500),
  activityLevel:       z.enum(ACTIVITY_LEVELS),
  goal:                z.enum(GOALS),
});

type ProfileFormInput = z.infer<typeof profileSchema>;

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } =
    useForm<ProfileFormInput>({
      resolver: zodResolver(profileSchema),
      defaultValues: {
        name:                user?.name               || "",
        diet:                (user?.diet as any)      || "NON_VEG",
        dietaryPreference:   (user?.dietaryPreference as any) || "NONE",
        dietaryRestrictions: (user?.dietaryRestrictions as any) || [],
        age:                 user?.age                || 25,
        gender:              (user?.gender as any)    || "MALE",
        height:              user?.height             || 170,
        weight:              user?.weight             || 70,
        activityLevel:       (user?.activityLevel as any) || "MODERATELY_ACTIVE",
        goal:                (user?.goal as any)      || "MAINTAIN",
      },
    });

  const watchedRestrictions = watch("dietaryRestrictions") || [];
  const watchedGoal         = watch("goal");
  const watchedDiet         = watch("diet");

  React.useEffect(() => {
    let newRestrictions = [...watchedRestrictions];
    if (watchedDiet === "VEGAN") {
      if (!newRestrictions.includes("Dairy")) newRestrictions.push("Dairy");
      if (!newRestrictions.includes("Eggs")) newRestrictions.push("Eggs");
      if (!newRestrictions.includes("Seafood")) newRestrictions.push("Seafood");
    } else if (watchedDiet === "VEGETARIAN") {
      if (!newRestrictions.includes("Seafood")) newRestrictions.push("Seafood");
      if (!newRestrictions.includes("Eggs")) newRestrictions.push("Eggs");
    }
    
    if (newRestrictions.length !== watchedRestrictions.length) {
      setValue("dietaryRestrictions", newRestrictions as any);
    }
  }, [watchedDiet, setValue]);

  const handleCheckboxChange = (r: typeof RESTRICTIONS[number], checked: boolean) => {
    const current = watchedRestrictions || [];
    setValue("dietaryRestrictions", checked ? [...current, r] : current.filter((x) => x !== r));
  };

  const onSubmit = async (data: ProfileFormInput) => {
    setSuccess(false);
    setError(null);
    setIsSubmitting(true);
    try {
      await updateProfile(data as any);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate("/dashboard");
      }, 1000);
    } catch (err: any) {
      setError(err?.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fetch live targets after save
  const { data: targets } = useQuery<NutritionTargets>({
    queryKey: ["nutrition-targets", user?.age, user?.weight, user?.activityLevel, user?.goal],
    queryFn: async () => {
      const res = await api.get<NutritionTargets>("/nutrition/targets");
      return res.data;
    },
    enabled: !!user,
  });

  const inputClass = "w-full px-3.5 py-2 border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-amber-600 transition-colors";
  const labelClass = "block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5";

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8 border-b border-stone-200 pb-4">
        <h1 className="text-3xl font-bold text-stone-800">User Profile</h1>
        <p className="text-stone-500 text-sm mt-1">Update your dietary preferences, fitness profile, and goals</p>
      </div>

      {/* Live calorie targets card */}
      {targets && (
        <div className="mb-6 bg-amber-50 border border-amber-100 p-5 flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-amber-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Your Targets</span>
          </div>
          {[
            { label: "BMR",    value: targets.bmr,          unit: "kcal" },
            { label: "TDEE",   value: targets.tdee,         unit: "kcal" },
            { label: "Goal",   value: targets.goalCalories, unit: "kcal" },
            { label: "Protein",value: targets.targetProtein,unit: "g" },
          ].map((t) => (
            <div key={t.label} className="text-center">
              <p className="text-lg font-bold text-stone-800">{t.value}</p>
              <p className="text-[10px] text-stone-500 uppercase tracking-wide">{t.unit} · {t.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white border border-stone-200 p-6 md:p-8">
        {success && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <Check size={18} /> Profile updated successfully!
          </div>
        )}
        {error && (
          <div role="alert" className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* ── Account ── */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Account</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Email</label>
                <input type="email" disabled value={user?.email || ""} className={`${inputClass} cursor-not-allowed text-stone-400`} />
              </div>
              <div>
                <label className={labelClass}>Full Name</label>
                <input type="text" {...register("name")} className={inputClass} />
                {errors.name && <p className="text-xs text-red-500 mt-1.5">{errors.name.message}</p>}
              </div>
            </div>
          </div>

          {/* ── Dietary ── */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Dietary</h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Diet</label>
                <select {...register("diet")} className={inputClass}>
                  {DIETS.map((p) => (
                    <option key={p} value={p}>{DIET_LABELS[p]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Eating Style</label>
                <select {...register("dietaryPreference")} className={inputClass}>
                  {DIETARY_PREFS.map((p) => (
                    <option key={p} value={p}>{DIETARY_PREFERENCE_LABELS[p]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Allergens / Restrictions</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 border border-stone-100 bg-stone-50/50">
                  {RESTRICTIONS.map((r) => {
                    const isForced = (watchedDiet === "VEGAN" && ["Dairy", "Eggs", "Seafood"].includes(r)) ||
                                     (watchedDiet === "VEGETARIAN" && ["Seafood", "Eggs"].includes(r));
                    return (
                      <label key={r} className={`flex items-center gap-2 text-sm text-stone-700 ${isForced ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          checked={watchedRestrictions.includes(r)}
                          onChange={(e) => handleCheckboxChange(r, e.target.checked)}
                          disabled={isForced}
                          className="w-4 h-4 accent-amber-600"
                        />
                        {r}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ── Fitness ── */}
          <div className="border-b border-stone-100 pb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Fitness Profile</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <label className={labelClass}>Age</label>
                <input type="number" {...register("age")} min={10} max={120} className={inputClass} />
                {errors.age && <p className="text-xs text-red-500 mt-1.5">{errors.age.message}</p>}
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select {...register("gender")} className={inputClass}>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{g.charAt(0) + g.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Height (cm)</label>
                <input type="number" {...register("height")} min={50} max={300} className={inputClass} />
                {errors.height && <p className="text-xs text-red-500 mt-1.5">{errors.height.message}</p>}
              </div>
              <div>
                <label className={labelClass}>Weight (kg)</label>
                <input type="number" {...register("weight")} min={20} max={500} className={inputClass} />
                {errors.weight && <p className="text-xs text-red-500 mt-1.5">{errors.weight.message}</p>}
              </div>
            </div>
            <div>
              <label className={labelClass}>Activity Level</label>
              <select {...register("activityLevel")} className={inputClass}>
                {ACTIVITY_LEVELS.map((al) => (
                  <option key={al} value={al}>{ACTIVITY_LEVEL_LABELS[al]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Goal ── */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Goal</h2>
            <div className="grid grid-cols-3 gap-3">
              {GOALS.map((g) => (
                <label
                  key={g}
                  className={`flex flex-col items-center gap-1.5 p-4 border text-center cursor-pointer transition-colors ${
                    watchedGoal === g
                      ? "border-amber-600 bg-amber-50 text-amber-700"
                      : "border-stone-200 text-stone-600 hover:border-amber-300"
                  }`}
                >
                  <input type="radio" value={g} {...register("goal")} className="sr-only" />
                  <span className="text-xs font-bold uppercase tracking-wider">{GOAL_LABELS[g].split(" (")[0]}</span>
                  {g === "LOSE" && <span className="text-[10px] text-stone-400">−500 kcal/day</span>}
                  {g === "GAIN" && <span className="text-[10px] text-stone-400">+300 kcal/day</span>}
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
