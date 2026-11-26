import User from "../models/user.model.js";
import { isApiRequest } from "../utils/request.js";

// List all users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    }

    return res.render("users/index", {
      title: "User Management",
      users,
      activeMenu: "users",
    });
  } catch (error) {
    next(error);
  }
};

// Get single user by ID
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Activate / Deactivate user
export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      return res.redirect("/users?error=" + encodeURIComponent("User not found"));
    }

    // Prevent deactivating own account if you are the current user
    if (user._id.toString() === req.user._id.toString()) {
      const msg = "You cannot deactivate your own account.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/users?error=" + encodeURIComponent(msg));
    }

    // Toggle status or set explicit value if provided in body
    if (typeof req.body.isActive === "boolean") {
      user.isActive = req.body.isActive;
    } else {
      user.isActive = !user.isActive;
    }

    await user.save();

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: `User has been ${user.isActive ? "activated" : "deactivated"} successfully.`,
        user: {
          _id: user._id,
          username: user.username,
          fullname: user.fullname,
          userRole: user.userRole,
          isActive: user.isActive,
        },
      });
    }

    return res.redirect("/users?success=" + encodeURIComponent(`User ${user.username} is now ${user.isActive ? "Active" : "Inactive"}`));
  } catch (error) {
    next(error);
  }
};

// Create new user (by Shop Owner)
export const createUser = async (req, res, next) => {
  try {
    const { fullname, username, password, userRole } = req.body;

    if (!fullname || !username || !password) {
      const msg = "Full name, username, and password are required.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/users?error=" + encodeURIComponent(msg));
    }

    const existingUser = await User.findOne({ username: username.toLowerCase().trim() });
    if (existingUser) {
      const msg = "Username already exists.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/users?error=" + encodeURIComponent(msg));
    }

    const validRoles = ["Shop Owner", "Item Manager", "Order Manager"];
    const role = validRoles.includes(userRole) ? userRole : "Order Manager";

    const newUser = await User.create({
      fullname: fullname.trim(),
      username: username.toLowerCase().trim(),
      password,
      userRole: role,
      isActive: true,
    });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: "User created successfully.",
        user: {
          _id: newUser._id,
          fullname: newUser.fullname,
          username: newUser.username,
          userRole: newUser.userRole,
          isActive: newUser.isActive,
        },
      });
    }

    return res.redirect("/users?success=" + encodeURIComponent("User created successfully."));
  } catch (error) {
    next(error);
  }
};

