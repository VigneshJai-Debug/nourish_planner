import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import prisma from "../utils/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "recipe_platform_fallback_secret_key";

// ─── Enum constants ────────────────────────────────────────────────────────────
const DIETS = ["NON_VEG", "VEGETARIAN", "VEGAN"] as const;
const DIETARY_PREFERENCES = ["NONE", "KETO", "HIGH_PROTEIN", "GLUTEN_FREE"] as const;
const DIETARY_RESTRICTIONS = ["Dairy", "Nuts", "Soy", "Gluten", "Eggs", "Seafood"] as const;
const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
const ACTIVITY_LEVELS = ["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE", "EXTRA_ACTIVE"] as const;
const GOALS = ["MAINTAIN", "LOSE", "GAIN"] as const;

// ─── Fitness sub-schema (shared between register + profileUpdate) ──────────────
const fitnessSchema = z.object({
  age:           z.number({ coerce: true }).int().min(10).max(120),
  gender:        z.enum(GENDERS),
  height:        z.number({ coerce: true }).positive().max(300),
  weight:        z.number({ coerce: true }).positive().max(500),
  activityLevel: z.enum(ACTIVITY_LEVELS),
  goal:          z.enum(GOALS),
});

// ─── Validation Schemas ────────────────────────────────────────────────────────
const registerSchema = z.object({
  name:                z.string().min(1, "Name is required"),
  email:               z.string().email("Invalid email address"),
  password:            z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword:     z.string(),
  diet:                z.enum(DIETS).optional().default("NON_VEG"),
  dietaryPreference:   z.enum(DIETARY_PREFERENCES).optional().default("NONE"),
  dietaryRestrictions: z.array(z.enum(DIETARY_RESTRICTIONS)).optional().default([]),
}).merge(fitnessSchema).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email:    z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const profileUpdateSchema = z.object({
  name:                z.string().min(1, "Name is required"),
  diet:                z.enum(DIETS),
  dietaryPreference:   z.enum(DIETARY_PREFERENCES),
  dietaryRestrictions: z.array(z.enum(DIETARY_RESTRICTIONS)),
}).merge(fitnessSchema);

// ─── Helper: serialise user to safe response shape ────────────────────────────
function serializeUser(user: any) {
  return {
    id:                  user.id,
    name:                user.name,
    email:               user.email,
    diet:                user.diet,
    dietaryPreference:   user.dietaryPreference,
    dietaryRestrictions: JSON.parse(user.dietaryRestrictions || "[]"),
    age:                 user.age,
    gender:              user.gender,
    height:              user.height,
    weight:              user.weight,
    activityLevel:       user.activityLevel,
    goal:                user.goal,
  };
}

const generateToken = (userId: string, email: string) =>
  jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: "7d" });

// ─── Controllers ──────────────────────────────────────────────────────────────
export const register = async (req: AuthRequest, res: Response) => {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success)
      return res.status(400).json({ error: validation.error.errors[0].message });

    const { name, email, password, diet, dietaryPreference, dietaryRestrictions,
            age, gender, height, weight, activityLevel, goal } = validation.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing)
      return res.status(400).json({ error: "Email is already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name, email, password: hashedPassword,
        diet, dietaryPreference, dietaryRestrictions: JSON.stringify(dietaryRestrictions),
        age, gender, height, weight, activityLevel, goal,
      },
    });

    const token = generateToken(user.id, user.email);
    return res.status(201).json({ token, user: serializeUser(user) });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success)
      return res.status(400).json({ error: validation.error.errors[0].message });

    const { email, password } = validation.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user)
      return res.status(401).json({ error: "Invalid email or password" });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
      return res.status(401).json({ error: "Invalid email or password" });

    const token = generateToken(user.id, user.email);
    return res.status(200).json({ token, user: serializeUser(user) });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json(serializeUser(user));
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const validation = profileUpdateSchema.safeParse(req.body);
    if (!validation.success)
      return res.status(400).json({ error: validation.error.errors[0].message });

    const { name, diet, dietaryPreference, dietaryRestrictions,
            age, gender, height, weight, activityLevel, goal } = validation.data;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name, diet, dietaryPreference, dietaryRestrictions: JSON.stringify(dietaryRestrictions),
        age, gender, height, weight, activityLevel, goal,
      },
    });

    return res.status(200).json(serializeUser(updated));
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
