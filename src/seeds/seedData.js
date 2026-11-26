import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/user.model.js";
import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

dotenv.config();

const seed = async () => {
  try {
    console.log("Starting database seeding...");
    await connectDB();

    // Clear existing collections
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log("Cleared existing collections.");

    // 1. Create Default Users
    const users = await User.create([
      {
        fullname: "Eng. Eyad Seleman",
        username: "owner",
        password: "password123",
        userRole: "Shop Owner",
        isActive: true,
      },
      {
        fullname: "Ahmed Ibrahim",
        username: "itemmgr",
        password: "password123",
        userRole: "Item Manager",
        isActive: true,
      },
      {
        fullname: "Sara Mohamed",
        username: "ordermgr",
        password: "password123",
        userRole: "Order Manager",
        isActive: true,
      },
    ]);
    console.log(`Created ${users.length} users (Password: password123).`);

    // 2. Create Categories
    const categories = await Category.create([
      { categoryName: "Smartphones & Tablets" },
      { categoryName: "Laptops & Computers" },
      { categoryName: "Audio & Accessories" },
      { categoryName: "Smart Watches" },
    ]);
    console.log(`Created ${categories.length} categories.`);

    // 3. Create Sample Products
    const products = await Product.create([
      {
        productName: "iPhone 15 Pro Max 256GB",
        price: 1199,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[0]._id,
          categoryName: categories[0].categoryName,
        },
      },
      {
        productName: "Samsung Galaxy S24 Ultra",
        price: 1299,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[0]._id,
          categoryName: categories[0].categoryName,
        },
      },
      {
        productName: "MacBook Pro 14 M3 Chip",
        price: 1599,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[1]._id,
          categoryName: categories[1].categoryName,
        },
      },
      {
        productName: "Dell XPS 15 OLED",
        price: 1450,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[1]._id,
          categoryName: categories[1].categoryName,
        },
      },
      {
        productName: "Sony WH-1000XM5 Wireless Headphones",
        price: 349,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[2]._id,
          categoryName: categories[2].categoryName,
        },
      },
      {
        productName: "Apple Watch Series 9 GPS",
        price: 399,
        photo: ["/images/default-product.svg"],
        category: {
          categoryID: categories[3]._id,
          categoryName: categories[3].categoryName,
        },
      },
    ]);
    console.log(`Created ${products.length} products.`);

    // 4. Create Sample Orders
    const now = new Date();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    await Order.create([
      {
        customer: {
          customerName: "Mostafa Hassan",
          customerPhone: "+20 101 234 5678",
          customerAddress: "12 Al-Nozha St, Heliopolis, Cairo",
        },
        products: [
          {
            productID: products[0]._id,
            productName: products[0].productName,
            quanttity: 1,
            peicePrice: products[0].price,
          },
          {
            productID: products[4]._id,
            productName: products[4].productName,
            quanttity: 2,
            peicePrice: products[4].price,
          },
        ],
        status: [
          { statusName: "Pending", statusDateTime: yesterday },
          { statusName: "In Progress", statusDateTime: now },
        ],
        orderDateTime: yesterday,
      },
      {
        customer: {
          customerName: "Youssef Mahmoud",
          customerPhone: "+20 112 345 6789",
          customerAddress: "45 El-Bahr St, Tanta",
        },
        products: [
          {
            productID: products[2]._id,
            productName: products[2].productName,
            quanttity: 1,
            peicePrice: products[2].price,
          },
        ],
        status: [
          { statusName: "Pending", statusDateTime: now },
        ],
        orderDateTime: now,
      },
      {
        customer: {
          customerName: "Mariam Tarek",
          customerPhone: "+20 122 987 6543",
          customerAddress: "88 Gamal Abdel Nasser, Alexandria",
        },
        products: [
          {
            productID: products[5]._id,
            productName: products[5].productName,
            quanttity: 1,
            peicePrice: products[5].price,
          },
        ],
        status: [
          { statusName: "Pending", statusDateTime: yesterday },
          { statusName: "In Progress", statusDateTime: yesterday },
          { statusName: "Completed", statusDateTime: now },
        ],
        orderDateTime: yesterday,
      },
    ]);
    console.log("Created 3 initial sample orders with status histories.");

    console.log("=========================================");
    console.log("Seeding completed successfully!");
    console.log("=========================================");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seed();

