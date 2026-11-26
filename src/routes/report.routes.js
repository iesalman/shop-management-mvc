import express from "express";
import {
  getProductsByCategoryReport,
  getOrdersReport,
  getDashboardStats,
} from "../controllers/report.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate);

// Dashboard KPI stats
router.get("/dashboard", getDashboardStats);

// Products by category report
router.get("/products-by-category", getProductsByCategoryReport);

// Orders report (specific day, status, or all)
router.get("/orders", getOrdersReport);

export default router;

