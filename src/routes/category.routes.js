import express from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authenticate);

// List all categories
router.get("/", getAllCategories);

// Get one category
router.get("/:id", getCategoryById);

// Add new category (Item Manager & Shop Owner)
router.post("/", authorize("Item Manager", "Shop Owner"), createCategory);

// Update category (PUT, PATCH, POST for HTML method override or forms)
router.put("/:id", authorize("Item Manager", "Shop Owner"), updateCategory);
router.patch("/:id", authorize("Item Manager", "Shop Owner"), updateCategory);
router.post("/:id/update", authorize("Item Manager", "Shop Owner"), updateCategory);

// Delete category
router.delete("/:id", authorize("Item Manager", "Shop Owner"), deleteCategory);
router.post("/:id/delete", authorize("Item Manager", "Shop Owner"), deleteCategory);

export default router;

