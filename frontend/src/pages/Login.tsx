import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { LogIn } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormInput = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormInput) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      navigate("/");
    } catch (err: any) {
      // API interceptor normalises all server errors to err.message
      setError(err?.message || "Login failed. Please check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-stone-200 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-50 text-amber-600 mb-3">
            <LogIn size={24} />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">Welcome Back</h1>
          <p className="text-sm text-stone-500 mt-1">Log in to manage your recipes and favorites</p>
        </div>

        {error && (
          <div role="alert" className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <span className="font-semibold shrink-0">Error:</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
              className="w-full px-3.5 py-2 border border-stone-300 bg-stone-50 text-sm focus:bg-white transition-colors"
            />
            {errors.email && (
              <p className="text-xs text-red-500 mt-1.5">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password")}
              className="w-full px-3.5 py-2 border border-stone-300 bg-stone-50 text-sm focus:bg-white transition-colors"
            />
            {errors.password && (
              <p className="text-xs text-red-500 mt-1.5">{errors.password.message}</p>
            )}
          </div>

          <button
            id="login-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors uppercase tracking-wider disabled:opacity-50"
          >
            {isSubmitting ? "Logging In..." : "Log In"}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-stone-100">
          <p className="text-sm text-stone-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-amber-600 hover:underline font-medium">
              Create one here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
