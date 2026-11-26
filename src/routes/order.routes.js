import express from "express";
import {
  getOpenedOrders,
  getAllOrders,
  getOrderById,
  renderCreateOrder,
  createOrder,
  editOrderStatus,
} from "../controllers/order.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authenticate);

// List all opened orders (PRD specific endpoint)
router.get("/opened", getOpenedOrders);

// Render new order form (for manual order entry)
router.get("/new", authorize("Order Manager", "Shop Owner"), renderCreateOrder);

// Add new order
router.post("/", authorize("Order Manager", "Shop Owner"), createOrder);

// List all orders (with filters)
router.get("/", getAllOrders);

// Show one order
router.get("/:id", getOrderById);

// Edit status order (PATCH, PUT, POST)
router.patch("/:id/status", authorize("Order Manager", "Shop Owner"), editOrderStatus);
router.put("/:id/status", authorize("Order Manager", "Shop Owner"), editOrderStatus);
router.post("/:id/status", authorize("Order Manager", "Shop Owner"), editOrderStatus);

export default router;

