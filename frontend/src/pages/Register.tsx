import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, ChevronRight, ChevronLeft, Leaf } from "lucide-react";
import { DIET_LABELS, DIETARY_PREFERENCE_LABELS, ACTIVITY_LEVEL_LABELS } from "../types";

// ─── Constants ────────────────────────────────────────────────────────────────
const DIETS = ["NON_VEG", "VEGETARIAN", "VEGAN"] as const;
const DIETARY_PREFERENCES = ["NONE", "KETO", "HIGH_PROTEIN", "GLUTEN_FREE"] as const;
const DIETARY_RESTRICTIONS = ["Dairy", "Nuts", "Soy", "Gluten", "Eggs", "Seafood"] as const;
const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
const ACTIVITY_LEVELS = ["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE", "EXTRA_ACTIVE"] as const;
const GOALS = ["MAINTAIN", "LOSE", "GAIN"] as const;

// ─── Full Schema ──────────────────────────────────────────────────────────────
const registerSchema = z.object({
  name:                z.string().min(1, "Name is required"),
  email:               z.string().email("Invalid email address"),
  password:            z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword:     z.string(),
  diet:                z.enum(DIETS).default("NON_VEG"),
  dietaryPreference:   z.enum(DIETARY_PREFERENCES).default("NONE"),
  dietaryRestrictions: z.array(z.enum(DIETARY_RESTRICTIONS)).default([]),
  age:           z.number({ coerce: true }).int().min(10, "Must be at least 10").max(120, "Must be at most 120"),
  gender:        z.enum(GENDERS),
  height:        z.number({ coerce: true }).positive("Height must be positive").max(300),
  weight:        z.number({ coerce: true }).positive("Weight must be positive").max(500),
  activityLevel: z.enum(ACTIVITY_LEVELS),
  goal:          z.enum(GOALS),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormInput = z.infer<typeof registerSchema>;

const STEP1_FIELDS = ["name", "email", "password", "confirmPassword"] as const;

// ─── Component ────────────────────────────────────────────────────────────────
export const Register: React.FC = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      diet:                "NON_VEG",
      dietaryPreference:   "NONE",
      dietaryRestrictions: [],
      gender:              "MALE",
      activityLevel:       "MODERATELY_ACTIVE",
      goal:                "MAINTAIN",
    },
  });

  const watchedRestrictions = watch("dietaryRestrictions") || [];
  const watchedDiet = watch("diet");

  useEffect(() => {
    let newRestrictions = [...watchedRestrictions];
    if (watchedDiet === "VEGAN") {
      if (!newRestrictions.includes("Dairy")) newRestrictions.push("Dairy");
      if (!newRestrictions.includes("Eggs")) newRestrictions.push("Eggs");
      if (!newRestrictions.includes("Seafood")) newRestrictions.push("Seafood");
    } else if (watchedDiet === "VEGETARIAN") {
      if (!newRestrictions.includes("Seafood")) newRestrictions.push("Seafood");
      if (!newRestrictions.includes("Eggs")) newRestrictions.push("Eggs");
    }
    
    // Only update if changed to avoid infinite loops
    if (newRestrictions.length !== watchedRestrictions.length) {
      setValue("dietaryRestrictions", newRestrictions as any);
    }
  }, [watchedDiet, setValue]);

  const handleCheckboxChange = (restriction: typeof DIETARY_RESTRICTIONS[number], checked: boolean) => {
    const current = watchedRestrictions || [];
    setValue("dietaryRestrictions", checked
      ? [...current, restriction]
      : current.filter((r) => r !== restriction)
    );
  };

  const goToStep2 = async () => {
    const valid = await trigger(STEP1_FIELDS);
    const pwd = watch("password");
    const cpwd = watch("confirmPassword");
    if (pwd !== cpwd) {
      setError("confirmPassword", { type: "manual", message: "Passwords do not match" });
      return;
    }
    if (valid) setStep(2);
  };

  const onSubmit = async (data: RegisterFormInput) => {
    setApiError(null);
    try {
      await authRegister({
        name:                data.name,
        email:               data.email,
        password:            data.password,
        confirmPassword:     data.confirmPassword,
        diet:                data.diet,
        dietaryPreference:   data.dietaryPreference,
        dietaryRestrictions: data.dietaryRestrictions,
        age:                 data.age,
        gender:              data.gender,
        height:              data.height,
        weight:              data.weight,
        activityLevel:       data.activityLevel,
        goal:                data.goal,
      });
      navigate("/dashboard");
    } catch (err: any) {
      setApiError(err?.message || "Registration failed. Please try again.");
    }
  };

  const inputClass = "w-full px-3.5 py-2 border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-amber-600 transition-colors";
  const labelClass = "block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5";
  const errorClass = "text-xs text-red-500 mt-1.5";

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-600 text-white mb-4">
            <UserPlus size={22} />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">Create Account</h1>
          <p className="text-stone-500 text-sm mt-1">Join NourishPlanner today</p>
        </div>

        <div className="flex items-center gap-0 mb-8">
          {[1, 2].map((s) => (
            <React.Fragment key={s}>
              <div className={`flex-1 h-1.5 transition-colors ${step >= s ? "bg-amber-600" : "bg-stone-200"}`} />
              {s < 2 && <div className="w-0" />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between mb-6 text-xs font-semibold uppercase tracking-wider">
          <span className={step === 1 ? "text-amber-600" : "text-stone-400"}>Step 1 — Account</span>
          <span className={step === 2 ? "text-amber-600" : "text-stone-400"}>Step 2 — Health Profile</span>
        </div>

        <div className="bg-white border border-stone-200 p-7">
          {apiError && (
            <div role="alert" className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-sm">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input type="text" {...register("name")} className={inputClass} />
                  {errors.name && <p className={errorClass}>{errors.name.message}</p>}
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <input type="email" {...register("email")} className={inputClass} />
                  {errors.email && <p className={errorClass}>{errors.email.message}</p>}
                </div>

                <div>
                  <label className={labelClass}>Password</label>
                  <input type="password" {...register("password")} className={inputClass} />
                  {errors.password && <p className={errorClass}>{errors.password.message}</p>}
                </div>

                <div>
                  <label className={labelClass}>Confirm Password</label>
                  <input type="password" {...register("confirmPassword")} className={inputClass} />
                  {errors.confirmPassword && <p className={errorClass}>{errors.confirmPassword.message}</p>}
                </div>

                <div className="border border-stone-100 bg-stone-50/50 p-4 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 border-b border-stone-200 pb-2 mb-4">
                    <Leaf size={12} className="inline-block mr-1" /> Dietary Profile
                  </h3>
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
                          {DIETARY_PREFERENCES.map((p) => (
                            <option key={p} value={p}>{DIETARY_PREFERENCE_LABELS[p]}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Allergens / Restrictions</label>
                        <div className="grid grid-cols-2 gap-2">
                          {DIETARY_RESTRICTIONS.map((r) => {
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

                <button
                  type="button"
                  onClick={goToStep2}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm uppercase tracking-wider transition-colors"
                >
                  Next — Health Profile <ChevronRight size={16} />
                </button>

                <p className="text-center text-xs text-stone-500 pt-1">
                  Already have an account?{" "}
                  <Link to="/login" className="text-amber-600 font-semibold hover:underline">Log in</Link>
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <p className="text-xs text-stone-500 bg-amber-50 border border-amber-100 p-3">
                  This helps us calculate your personalised calorie targets using the Mifflin-St Jeor equation.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Age</label>
                    <input type="number" {...register("age")} min={10} max={120} className={inputClass} />
                    {errors.age && <p className={errorClass}>{errors.age.message}</p>}
                  </div>
                  <div>
                    <label className={labelClass}>Gender</label>
                    <select {...register("gender")} className={inputClass}>
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>{g.charAt(0) + g.slice(1).toLowerCase()}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Height (cm)</label>
                    <input type="number" {...register("height")} min={50} max={300} className={inputClass} />
                    {errors.height && <p className={errorClass}>{errors.height.message}</p>}
                  </div>
                  <div>
                    <label className={labelClass}>Weight (kg)</label>
                    <input type="number" {...register("weight")} min={20} max={500} className={inputClass} />
                    {errors.weight && <p className={errorClass}>{errors.weight.message}</p>}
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

                <div>
                  <label className={labelClass}>Goal</label>
                  <div className="grid grid-cols-3 gap-2">
                    {GOALS.map((g) => {
                      const watched = watch("goal");
                      return (
                        <label
                          key={g}
                          className={`flex flex-col items-center gap-1 p-3 border text-xs font-semibold cursor-pointer transition-colors text-center ${
                            watched === g
                              ? "border-amber-600 bg-amber-50 text-amber-700"
                              : "border-stone-200 text-stone-600 hover:border-amber-300"
                          }`}
                        >
                          <input type="radio" value={g} {...register("goal")} className="sr-only" />
                          {g === "LOSE" ? "Lose Weight" : g === "GAIN" ? "Gain Weight" : "Maintain"}
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1.5 px-4 py-2.5 border border-stone-200 text-stone-600 text-sm font-semibold hover:bg-stone-50 transition-colors"
                  >
                    <ChevronLeft size={16} /> Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    <UserPlus size={16} /> {isSubmitting ? "Creating account..." : "Create Account"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
