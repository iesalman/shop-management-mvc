import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { isApiRequest } from "../utils/request.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, userRole: user.userRole },
    process.env.JWT_SECRET || "store_management_system_jwt_secret_key_2026",
    { expiresIn: "7d" }
  );
};

// Sign up new user
export const signup = async (req, res, next) => {
  try {
    const { fullname, username, password, userRole } = req.body;

    if (!fullname || !username || !password) {
      return res.status(400).json({
        success: false,
        message: "Fullname, username, and password are required.",
      });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    // Role validation
    const validRoles = ["Shop Owner", "Item Manager", "Order Manager"];
    let role = userRole || "Order Manager";
    if (!validRoles.includes(role)) {
      role = "Order Manager";
    }

    const user = await User.create({
      fullname: fullname.trim(),
      username: username.toLowerCase().trim(),
      password,
      userRole: role,
      isActive: true,
    });

    const token = generateToken(user);

    // Set cookie for browser session
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "lax",
    });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: "User registered successfully.",
        token,
        user: {
          _id: user._id,
          fullname: user.fullname,
          username: user.username,
          userRole: user.userRole,
          isActive: user.isActive,
        },
      });
    }

    return res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
};

// Sign in existing user
export const signin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      const msg = "Username and password are required.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/login?error=" + encodeURIComponent(msg));
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) {
      const msg = "Invalid username or password.";
      if (isApiRequest(req)) {
        return res.status(401).json({ success: false, message: msg });
      }
      return res.redirect("/login?error=" + encodeURIComponent(msg));
    }

    if (!user.isActive) {
      const msg = "Account is deactivated. Please contact the Shop Owner.";
      if (isApiRequest(req)) {
        return res.status(403).json({ success: false, message: msg });
      }
      return res.redirect("/login?error=" + encodeURIComponent(msg));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const msg = "Invalid username or password.";
      if (isApiRequest(req)) {
        return res.status(401).json({ success: false, message: msg });
      }
      return res.redirect("/login?error=" + encodeURIComponent(msg));
    }

    const token = generateToken(user);

    // Set cookie for web views
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
    });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: "Logged in successfully.",
        token,
        user: {
          _id: user._id,
          fullname: user.fullname,
          username: user.username,
          userRole: user.userRole,
          isActive: user.isActive,
        },
      });
    }

    return res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
};

// Sign out / logout
export const signout = async (req, res) => {
  res.clearCookie("token");
  if (isApiRequest(req)) {
    return res.status(200).json({ success: true, message: "Logged out successfully." });
  }
  return res.redirect("/login?success=" + encodeURIComponent("You have been signed out."));
};

// Get current user profile
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

// Change password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.params.id || req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // If changing own password, require currentPassword verification
    if (req.user._id.toString() === user._id.toString()) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: "Current password is required." });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Incorrect current password." });
      }
    } else {
      // If another user's password, must be Shop Owner
      if (req.user.userRole !== "Shop Owner") {
        return res.status(403).json({ success: false, message: "Only Shop Owner can reset other users' passwords." });
      }
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long.",
      });
    }

    user.password = newPassword;
    await user.save();

    if (isApiRequest(req)) {
      return res.status(200).json({ success: true, message: "Password updated successfully." });
    }
    return res.redirect("/users?success=" + encodeURIComponent("Password changed successfully."));
  } catch (error) {
    next(error);
  }
};

