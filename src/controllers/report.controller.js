import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";
import { isApiRequest } from "../utils/request.js";

// Report: Show products belong to one category
export const getProductsByCategoryReport = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    const categories = await Category.find().sort({ categoryName: 1 });

    let filter = {};
    let selectedCategory = null;

    if (categoryId) {
      filter["category.categoryID"] = categoryId;
      selectedCategory = await Category.findById(categoryId);
    }

    const products = await Product.find(filter).sort({ productName: 1 });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: products.length,
        selectedCategory,
        products,
      });
    }

    return res.render("reports/products", {
      title: "Products by Category Report",
      categories,
      products,
      selectedCategoryId: categoryId || "",
      selectedCategory,
      activeMenu: "reports",
    });
  } catch (error) {
    next(error);
  }
};

// Report: Show orders in specific day, with specific one status, or all status types
export const getOrdersReport = async (req, res, next) => {
  try {
    const { date, status } = req.query;
    let query = {};

    // Specific day filter
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.orderDateTime = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await Order.find(query).sort({ orderDateTime: -1 });

    // Filter by specific status or keep all status types
    let filteredOrders = orders;
    if (status && status !== "all") {
      filteredOrders = orders.filter((order) => order.currentStatus === status);
    }

    // Calculate report statistics
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrdersCount = filteredOrders.length;

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: totalOrdersCount,
        totalRevenue,
        filters: {
          date: date || "all",
          status: status || "all",
        },
        orders: filteredOrders,
      });
    }

    return res.render("reports/orders", {
      title: "Orders Performance Report",
      orders: filteredOrders,
      selectedDate: date || "",
      selectedStatus: status || "all",
      totalRevenue,
      totalOrdersCount,
      activeMenu: "reports",
    });
  } catch (error) {
    next(error);
  }
};

// Dashboard KPI overview
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalProducts, totalCategories, allOrders, totalUsers] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Order.find(),
      User.countDocuments(),
    ]);

    const pendingOrders = allOrders.filter((o) => o.currentStatus === "Pending").length;
    const inProgressOrders = allOrders.filter((o) => o.currentStatus === "In Progress").length;
    const completedOrders = allOrders.filter((o) => o.currentStatus === "Completed").length;
    const openedOrders = pendingOrders + inProgressOrders;

    const totalRevenue = allOrders
      .filter((o) => o.currentStatus === "Completed")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const stats = {
      totalProducts,
      totalCategories,
      totalOrders: allOrders.length,
      openedOrders,
      pendingOrders,
      inProgressOrders,
      completedOrders,
      totalRevenue,
      totalUsers,
    };

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        stats,
      });
    }

    // Get recent 5 orders and recent 5 products for dashboard
    const recentOrders = allOrders.slice(0, 5);
    const recentProducts = await Product.find().sort({ createdAt: -1 }).limit(5);

    return res.render("dashboard/index", {
      title: "Shop Management Dashboard",
      stats,
      recentOrders,
      recentProducts,
      activeMenu: "dashboard",
    });
  } catch (error) {
    next(error);
  }
};

