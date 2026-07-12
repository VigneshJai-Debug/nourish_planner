import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes";
import recipeRoutes from "./routes/recipeRoutes";
import favoriteRoutes from "./routes/favoriteRoutes";
import mealPlanRoutes from "./routes/mealPlanRoutes";
import mealItemRoutes from "./routes/mealItemRoutes";
import nutritionRoutes from "./routes/nutritionRoutes";
import recommendationRoutes from "./routes/recommendationRoutes";
import analyticsRoutes from "./routes/analyticsRoutes";

// Load environment variables FIRST before anything else
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// --- Security: Restrict CORS to known origin (frontend dev server) ---
const ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, Postman, etc.) in dev
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS: Origin not allowed"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// --- Security: Limit request body size to 1MB to prevent payload attacks ---
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// --- Security: Remove X-Powered-By header to avoid fingerprinting ---
app.disable("x-powered-by");

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/meal-items", mealItemRoutes);
app.use("/api/nutrition", nutritionRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health check endpoint
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// --- Global error handler (prevents stack traces leaking to client) ---
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ error: "An unexpected error occurred" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});
