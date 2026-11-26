import express from "express";
import {
  getAllProducts,
  getProductById,
  renderCreateProduct,
  renderEditProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { uploadProductPhotos } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.use(authenticate);

// View routes (EJS forms)
router.get("/new", authorize("Item Manager", "Shop Owner"), renderCreateProduct);
router.get("/:id/edit", authorize("Item Manager", "Shop Owner"), renderEditProduct);

// List all products
router.get("/", getAllProducts);

// Get one product
router.get("/:id", getProductById);

// Add new product (with photo upload)
router.post("/", authorize("Item Manager", "Shop Owner"), uploadProductPhotos, createProduct);

// Update product
router.put("/:id", authorize("Item Manager", "Shop Owner"), uploadProductPhotos, updateProduct);
router.patch("/:id", authorize("Item Manager", "Shop Owner"), uploadProductPhotos, updateProduct);
router.post("/:id/update", authorize("Item Manager", "Shop Owner"), uploadProductPhotos, updateProduct);

// Delete product
router.delete("/:id", authorize("Item Manager", "Shop Owner"), deleteProduct);
router.post("/:id/delete", authorize("Item Manager", "Shop Owner"), deleteProduct);

export default router;

