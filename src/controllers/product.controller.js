import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import { isApiRequest } from "../utils/request.js";

// List all products (supports category filter & search)
export const getAllProducts = async (req, res, next) => {
  try {
    const { categoryId, search } = req.query;
    const filter = {};

    if (categoryId) {
      filter["category.categoryID"] = categoryId;
    }

    if (search) {
      filter.productName = { $regex: search.trim(), $options: "i" };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    const categories = await Category.find().sort({ categoryName: 1 });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: products.length,
        products,
      });
    }

    return res.render("products/index", {
      title: "Product Catalog",
      products,
      categories,
      selectedCategory: categoryId || "",
      searchQuery: search || "",
      activeMenu: "products",
    });
  } catch (error) {
    next(error);
  }
};

// Get single product by ID
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
      return res.redirect("/products?error=" + encodeURIComponent("Product not found"));
    }

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        product,
      });
    }

    return res.render("products/detail", {
      title: product.productName,
      product,
      activeMenu: "products",
    });
  } catch (error) {
    next(error);
  }
};

// Render new product form
export const renderCreateProduct = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ categoryName: 1 });
    return res.render("products/form", {
      title: "Add New Product",
      product: null,
      categories,
      activeMenu: "products",
    });
  } catch (error) {
    next(error);
  }
};

// Render edit product form
export const renderEditProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.redirect("/products?error=" + encodeURIComponent("Product not found"));
    }
    const categories = await Category.find().sort({ categoryName: 1 });
    return res.render("products/form", {
      title: `Edit ${product.productName}`,
      product,
      categories,
      activeMenu: "products",
    });
  } catch (error) {
    next(error);
  }
};

// Add new product
export const createProduct = async (req, res, next) => {
  try {
    const { productName, price, categoryID } = req.body;

    if (!productName || price === undefined || !categoryID) {
      const msg = "Product name, price, and category are required.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/products/new?error=" + encodeURIComponent(msg));
    }

    // Resolve category
    const cat = await Category.findById(categoryID);
    if (!cat) {
      const msg = "Selected category does not exist.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/products/new?error=" + encodeURIComponent(msg));
    }

    // Process uploaded photos
    let photoPaths = [];
    if (req.files) {
      if (req.files.photos && req.files.photos.length > 0) {
        photoPaths = req.files.photos.map((file) => `/uploads/${file.filename}`);
      } else if (req.files.photo && req.files.photo.length > 0) {
        photoPaths = req.files.photo.map((file) => `/uploads/${file.filename}`);
      }
    } else if (req.file) {
      photoPaths = [`/uploads/${req.file.filename}`];
    }

    // If photos passed as URLs in request body
    if (photoPaths.length === 0 && req.body.photo) {
      photoPaths = Array.isArray(req.body.photo) ? req.body.photo : [req.body.photo];
    }

    // Fallback placeholder image if no photo uploaded
    if (photoPaths.length === 0) {
      photoPaths = ["/images/default-product.png"];
    }

    const product = await Product.create({
      productName: productName.trim(),
      price: Number(price),
      photo: photoPaths,
      category: {
        categoryID: cat._id,
        categoryName: cat.categoryName,
      },
    });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: "Product created successfully",
        product,
      });
    }

    return res.redirect("/products?success=" + encodeURIComponent("Product created successfully"));
  } catch (error) {
    next(error);
  }
};

// Update product
export const updateProduct = async (req, res, next) => {
  try {
    const { productName, price, categoryID } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      const msg = "Product not found";
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: msg });
      }
      return res.redirect("/products?error=" + encodeURIComponent(msg));
    }

    if (productName) product.productName = productName.trim();
    if (price !== undefined) product.price = Number(price);

    if (categoryID) {
      const cat = await Category.findById(categoryID);
      if (!cat) {
        const msg = "Selected category does not exist";
        if (isApiRequest(req)) {
          return res.status(400).json({ success: false, message: msg });
        }
        return res.redirect(`/products/${product._id}/edit?error=` + encodeURIComponent(msg));
      }
      product.category = {
        categoryID: cat._id,
        categoryName: cat.categoryName,
      };
    }

    // Process new photos if uploaded
    let newPhotos = [];
    if (req.files) {
      if (req.files.photos && req.files.photos.length > 0) {
        newPhotos = req.files.photos.map((f) => `/uploads/${f.filename}`);
      } else if (req.files.photo && req.files.photo.length > 0) {
        newPhotos = req.files.photo.map((f) => `/uploads/${f.filename}`);
      }
    } else if (req.file) {
      newPhotos = [`/uploads/${req.file.filename}`];
    }

    if (newPhotos.length > 0) {
      product.photo = newPhotos;
    } else if (req.body.photo) {
      product.photo = Array.isArray(req.body.photo) ? req.body.photo : [req.body.photo];
    }

    await product.save();

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: "Product updated successfully",
        product,
      });
    }

    return res.redirect("/products?success=" + encodeURIComponent("Product updated successfully"));
  } catch (error) {
    next(error);
  }
};

// Delete product
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
      return res.redirect("/products?error=" + encodeURIComponent("Product not found"));
    }

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: "Product deleted successfully",
      });
    }

    return res.redirect("/products?success=" + encodeURIComponent("Product deleted successfully"));
  } catch (error) {
    next(error);
  }
};

