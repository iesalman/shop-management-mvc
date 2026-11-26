import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { isApiRequest } from "../utils/request.js";

// List all opened orders (Pending, In Progress)
export const getOpenedOrders = async (req, res, next) => {
  try {
    const allOrders = await Order.find().sort({ orderDateTime: -1 });
    const openedOrders = allOrders.filter((order) => {
      const current = order.currentStatus;
      return current === "Pending" || current === "In Progress";
    });

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: openedOrders.length,
        orders: openedOrders,
      });
    }

    return res.render("orders/index", {
      title: "Opened Orders",
      orders: openedOrders,
      filterType: "opened",
      activeMenu: "orders",
    });
  } catch (error) {
    next(error);
  }
};

// List all orders (with optional status or date filter)
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, date } = req.query;
    let query = {};

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.orderDateTime = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await Order.find(query).sort({ orderDateTime: -1 });

    let filteredOrders = orders;
    if (status && status !== "all") {
      filteredOrders = orders.filter((o) => o.currentStatus === status);
    }

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        count: filteredOrders.length,
        orders: filteredOrders,
      });
    }

    return res.render("orders/index", {
      title: "All Orders",
      orders: filteredOrders,
      filterType: "all",
      selectedStatus: status || "all",
      selectedDate: date || "",
      activeMenu: "orders",
    });
  } catch (error) {
    next(error);
  }
};

// Show one order by ID
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      return res.redirect("/orders?error=" + encodeURIComponent("Order not found"));
    }

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        order,
      });
    }

    return res.render("orders/detail", {
      title: `Order #${order._id.toString().slice(-6)}`,
      order,
      activeMenu: "orders",
    });
  } catch (error) {
    next(error);
  }
};

// Render create new order form
export const renderCreateOrder = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ productName: 1 });
    return res.render("orders/create", {
      title: "Create Customer Order",
      products,
      activeMenu: "orders",
    });
  } catch (error) {
    next(error);
  }
};

// Add new order
export const createOrder = async (req, res, next) => {
  try {
    const { customer, customerName, customerPhone, customerAddress, products } = req.body;

    const custInfo = {
      customerName: customer?.customerName || customerName,
      customerPhone: customer?.customerPhone || customerPhone,
      customerAddress: customer?.customerAddress || customerAddress,
    };

    if (!custInfo.customerName || !custInfo.customerPhone || !custInfo.customerAddress) {
      const msg = "Customer name, phone, and address are required.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/orders/new?error=" + encodeURIComponent(msg));
    }

    let parsedProducts = products;
    if (typeof products === "string") {
      try {
        parsedProducts = JSON.parse(products);
      } catch (e) {
        parsedProducts = [];
      }
    }

    if (!Array.isArray(parsedProducts) || parsedProducts.length === 0) {
      const msg = "At least one product is required in the order.";
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect("/orders/new?error=" + encodeURIComponent(msg));
    }

    const formattedProducts = [];
    for (const item of parsedProducts) {
      const productDoc = await Product.findById(item.productID);
      const name = item.productName || (productDoc ? productDoc.productName : "Unknown Item");
      const price = Number(item.peicePrice ?? item.piecePrice ?? (productDoc ? productDoc.price : 0));
      const qty = Number(item.quanttity ?? item.quantity ?? 1);

      formattedProducts.push({
        productID: item.productID,
        productName: name,
        quanttity: qty,
        peicePrice: price,
      });
    }

    const order = await Order.create({
      customer: custInfo,
      products: formattedProducts,
      status: [
        {
          statusName: "Pending",
          statusDateTime: new Date(),
        },
      ],
      orderDateTime: new Date(),
    });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: "Order created successfully",
        order,
      });
    }

    return res.redirect(`/orders/${order._id}?success=` + encodeURIComponent("Order registered successfully"));
  } catch (error) {
    next(error);
  }
};

// Edit status of order
export const editOrderStatus = async (req, res, next) => {
  try {
    const { statusName } = req.body;
    const validStatuses = ["Pending", "In Progress", "Completed", "Cancelled"];

    if (!statusName || !validStatuses.includes(statusName)) {
      const msg = `Invalid status. Valid values: ${validStatuses.join(", ")}`;
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: msg });
      }
      return res.redirect(`/orders/${req.params.id}?error=` + encodeURIComponent(msg));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      const msg = "Order not found";
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: msg });
      }
      return res.redirect("/orders?error=" + encodeURIComponent(msg));
    }

    order.status.push({
      statusName,
      statusDateTime: new Date(),
    });

    await order.save();

    if (isApiRequest(req)) {
      return res.status(200).json({
        success: true,
        message: `Order status updated to '${statusName}'`,
        order,
      });
    }

    return res.redirect(`/orders/${order._id}?success=` + encodeURIComponent(`Status updated to ${statusName}`));
  } catch (error) {
    next(error);
  }
};

