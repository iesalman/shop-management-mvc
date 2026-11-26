import express from "express";
import {
  getAllUsers,
  getUserById,
  toggleUserStatus,
  createUser,
} from "../controllers/user.controller.js";
import { signup, signin, changePassword } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// Public auth endpoints under users (PRD requirement: endpoints: users: signup, signin)
router.post("/signup", signup);
router.post("/signin", signin);

// Protected Shop Owner only endpoints
router.use(authenticate);

// List all users
router.get("/", authorize("Shop Owner"), getAllUsers);

// Create new user (by Shop Owner)
router.post("/", authorize("Shop Owner"), createUser);

// Get one user
router.get("/:id", authorize("Shop Owner"), getUserById);

// Activate / Deactivate user (PATCH and POST for HTML forms)
router.patch("/:id/status", authorize("Shop Owner"), toggleUserStatus);
router.post("/:id/toggle-status", authorize("Shop Owner"), toggleUserStatus);

// Change password (PRD requirement: users: change password)
router.patch("/:id/change-password", authorize("Shop Owner"), changePassword);
router.post("/:id/change-password", authorize("Shop Owner"), changePassword);

export default router;

