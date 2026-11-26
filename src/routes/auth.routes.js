import express from "express";
import { signup, signin, signout, getMe, changePassword } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public auth routes
router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", signout);
router.get("/logout", signout);

// Protected auth routes
router.get("/me", authenticate, getMe);
router.patch("/change-password", authenticate, changePassword);
router.put("/change-password", authenticate, changePassword);

export default router;

