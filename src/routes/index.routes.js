import express from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import categoryRoutes from "./category.routes.js";
import productRoutes from "./product.routes.js";
import orderRoutes from "./order.routes.js";
import reportRoutes from "./report.routes.js";
import { authenticate, optionalAuth } from "../middlewares/auth.middleware.js";
import { getDashboardStats } from "../controllers/report.controller.js";
import { signin, signout } from "../controllers/auth.controller.js";

const router = express.Router();

// ================= API ENDPOINTS =================
router.use("/api/auth", authRoutes);
router.use("/api/users", userRoutes);
router.use("/api/categories", categoryRoutes);
router.use("/api/products", productRoutes);
router.use("/api/orders", orderRoutes);
router.use("/api/reports", reportRoutes);

// ================= WEB VIEWS & ACTIONS =================
// Root route
router.get("/", optionalAuth, (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.redirect("/login");
});

// Login page
router.get("/login", optionalAuth, (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.render("auth/login", {
    title: "Sign In - Simple Shop Management System",
    error: req.query.error || null,
    success: req.query.success || null,
  });
});

// Web Login & Logout handling
router.post("/login", signin);
router.get("/logout", signout);
router.post("/logout", signout);

// Dashboard page
router.get("/dashboard", authenticate, getDashboardStats);

// Mount web view routes (same controller handles both API & Web)
router.use("/users", userRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/reports", reportRoutes);

export default router;
