import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import { isApiRequest } from "../utils/request.js";

// List all categories
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ categoryName: 1 });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: categories.length,
        categories,
      });
    }

    return res.render("categories/index", {
      title: "Categories",
      categories,
      activeMenu: "categories",
    });
  } catch (error) {
    next(error);
  }
};

// Get one category by ID
export const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
};

// Add new category
export const createCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.body;

    if (!categoryName || !categoryName.trim()) {
      const msg = "Category name is required";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    const trimmedName = categoryName.trim();
    const existing = await Category.findOne({
      categoryName: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existing) {
      const msg = "Category already exists";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    const category = await Category.create({ categoryName: trimmedName });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: "Category created successfully",
        category,
      });
    }

    return res.redirect("/categories?success=" + encodeURIComponent("Category created successfully"));
  } catch (error) {
    next(error);
  }
};

// Update category
export const updateCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.body;

    if (!categoryName || !categoryName.trim()) {
      const msg = "Category name is required";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    const trimmedName = categoryName.trim();
    const category = await Category.findById(req.params.id);

    if (!category) {
      const msg = "Category not found";
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    // Check duplicate
    const existing = await Category.findOne({
      _id: { $ne: req.params.id },
      categoryName: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existing) {
      const msg = "Another category with this name already exists";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    category.categoryName = trimmedName;
    await category.save();

    // Also synchronize categoryName in products belonging to this category
    await Product.updateMany(
      { "category.categoryID": category._id },
      { $set: { "category.categoryName": trimmedName } }
    );

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: "Category updated successfully",
        category,
      });
    }

    return res.redirect("/categories?success=" + encodeURIComponent("Category updated successfully"));
  } catch (error) {
    next(error);
  }
};

// Delete category
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: "Category not found" });
      }
      return res.redirect("/categories?error=" + encodeURIComponent("Category not found"));
    }

    // Check if category is used by products
    const productCount = await Product.countDocuments({ "category.categoryID": category._id });
    if (productCount > 0) {
      const msg = `Cannot delete category because it is assigned to ${productCount} product(s). Please reassign or delete the products first.`;
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/categories?error=" + encodeURIComponent(msg));
    }

    await Category.findByIdAndDelete(req.params.id);

    if (isApiRequest(req)) {
      return res.status(200).json({ success: true, message: "Category deleted successfully" });
    }

    return res.redirect("/categories?success=" + encodeURIComponent("Category deleted successfully"));
  } catch (error) {
    next(error);
  }
};

