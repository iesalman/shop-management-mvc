import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { isApiRequest } from "../utils/request.js";

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // Check Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      if (isApiRequest(req)) {
        return res.status(401).json({
          success: false,
          message: "Authentication required. Please provide a valid token.",
        });
      }
      return res.redirect("/login?error=" + encodeURIComponent("Please log in to continue"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "store_management_system_jwt_secret_key_2026");
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      if (isApiRequest(req)) {
        return res.status(401).json({ success: false, message: "User account no longer exists." });
      }
      res.clearCookie("token");
      return res.redirect("/login?error=" + encodeURIComponent("Session expired. Please log in again."));
    }

    if (!user.isActive) {
      if (isApiRequest(req)) {
        return res.status(403).json({ success: false, message: "Your account is deactivated. Contact the Shop Owner." });
      }
      res.clearCookie("token");
      return res.redirect("/login?error=" + encodeURIComponent("Account is deactivated. Contact the Shop Owner."));
    }

    req.user = user;
    res.locals.currentUser = user;
    next();
  } catch (error) {
    if (isApiRequest(req)) {
      return res.status(401).json({ success: false, message: "Invalid or expired token.", error: error.message });
    }
    res.clearCookie("token");
    return res.redirect("/login?error=" + encodeURIComponent("Session invalid. Please log in again."));
  }
};

// Optional auth (for views where logged in user might or might not be present)
export const optionalAuth = async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "store_management_system_jwt_secret_key_2026");
      const user = await User.findById(decoded.id).select("-password");
      if (user && user.isActive) {
        req.user = user;
        res.locals.currentUser = user;
      }
    }
  } catch (err) {
    // Ignore invalid token in optional auth
  }
  next();
};

