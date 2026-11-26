import { isApiRequest } from "../utils/request.js";

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      if (isApiRequest(req)) {
        return res.status(401).json({ success: false, message: "Authentication required" });
      }
      return res.redirect("/login");
    }

    // Shop Owner has super-admin privileges across all modules
    if (req.user.userRole === "Shop Owner") {
      return next();
    }

    if (!roles.includes(req.user.userRole)) {
      if (isApiRequest(req)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Role '${req.user.userRole}' is not authorized to access this resource.`,
        });
      }
      return res.status(403).render("partials/error", {
        title: "Access Denied",
        status: 403,
        message: `Your role (${req.user.userRole}) does not have permission to view this page.`,
      });
    }

    next();
  };
};

