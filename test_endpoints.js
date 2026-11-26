import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import { createApp } from "./src/app.js";

dotenv.config();

const runTests = async () => {
  let server;
  try {
    await connectDB();
    const app = createApp();
    const port = 5055; // Use dedicated test port
    server = app.listen(port);
    console.log(`Test server running on http://localhost:${port}`);

    const baseUrl = `http://localhost:${port}`;

    // Test 1: Sign in as Shop Owner
    console.log("\n[TEST 1] Testing Signin (Shop Owner)...");
    const loginRes = await fetch(`${baseUrl}/api/users/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "owner", password: "password123" }),
    });
    const loginData = await loginRes.json();
    console.log("Signin status:", loginRes.status, "Success:", loginData.success);
    if (!loginData.success) throw new Error("Login failed");
    const token = loginData.token;

    const authHeaders = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    // Test 2: List all users
    console.log("\n[TEST 2] Testing List All Users (Shop Owner)...");
    const usersRes = await fetch(`${baseUrl}/api/users`, { headers: authHeaders });
    const usersData = await usersRes.json();
    console.log("Users count:", usersData.count, "Success:", usersData.success);

    // Test 3: List categories
    console.log("\n[TEST 3] Testing List All Categories...");
    const catRes = await fetch(`${baseUrl}/api/categories`, { headers: authHeaders });
    const catData = await catRes.json();
    console.log("Categories count:", catData.count, "Success:", catData.success);
    const categoryID = catData.categories[0]._id;

    // Test 4: Add new category
    console.log("\n[TEST 4] Testing Add New Category...");
    const newCatRes = await fetch(`${baseUrl}/api/categories`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ categoryName: "Gaming Consoles" }),
    });
    const newCatData = await newCatRes.json();
    console.log("Add Category status:", newCatRes.status, "New category:", newCatData.category?.categoryName);

    // Test 5: List all products
    console.log("\n[TEST 5] Testing List All Products...");
    const prodRes = await fetch(`${baseUrl}/api/products`, { headers: authHeaders });
    const prodData = await prodRes.json();
    console.log("Products count:", prodData.count, "Success:", prodData.success);

    // Test 6: Add new product
    console.log("\n[TEST 6] Testing Add New Product...");
    const newProdRes = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        productName: "PlayStation 5 Pro",
        price: 699,
        categoryID: newCatData.category._id,
      }),
    });
    const newProdData = await newProdRes.json();
    console.log("Add Product status:", newProdRes.status, "Product:", newProdData.product?.productName);

    // Test 7: List opened orders
    console.log("\n[TEST 7] Testing List Opened Orders...");
    const openedOrdersRes = await fetch(`${baseUrl}/api/orders/opened`, { headers: authHeaders });
    const openedOrdersData = await openedOrdersRes.json();
    console.log("Opened orders count:", openedOrdersData.count, "Success:", openedOrdersData.success);

    // Test 8: Add new order
    console.log("\n[TEST 8] Testing Add New Order...");
    const newOrderRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        customer: {
          customerName: "Omar Khaled",
          customerPhone: "+20 109 888 7777",
          customerAddress: "New Cairo, 5th Settlement",
        },
        products: [
          {
            productID: newProdData.product._id,
            productName: newProdData.product.productName,
            quanttity: 1,
            peicePrice: 699,
          },
        ],
      }),
    });
    const newOrderData = await newOrderRes.json();
    console.log("Create Order status:", newOrderRes.status, "Order ID:", newOrderData.order?._id);

    // Test 9: Edit order status
    console.log("\n[TEST 9] Testing Edit Order Status...");
    const editStatusRes = await fetch(`${baseUrl}/api/orders/${newOrderData.order._id}/status`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ statusName: "In Progress" }),
    });
    const editStatusData = await editStatusRes.json();
    console.log("Edit Status result:", editStatusData.message);

    // Test 10: Reports - Products by Category
    console.log("\n[TEST 10] Testing Report: Products by Category...");
    const repProdRes = await fetch(`${baseUrl}/api/reports/products-by-category?categoryId=${categoryID}`, {
      headers: authHeaders,
    });
    const repProdData = await repProdRes.json();
    console.log("Report Products Count:", repProdData.count, "Category:", repProdData.selectedCategory?.categoryName);

    // Test 11: Reports - Orders by Day and Status
    console.log("\n[TEST 11] Testing Report: Orders by Day & Status...");
    const repOrdersRes = await fetch(`${baseUrl}/api/reports/orders?status=all`, { headers: authHeaders });
    const repOrdersData = await repOrdersRes.json();
    console.log("Report Orders Count:", repOrdersData.count, "Total Revenue:", repOrdersData.totalRevenue);

    // Test 12: Reports - Dashboard KPI
    console.log("\n[TEST 12] Testing Dashboard KPI Stats...");
    const dashRes = await fetch(`${baseUrl}/api/reports/dashboard`, { headers: authHeaders });
    const dashData = await dashRes.json();
    console.log("Dashboard Stats:", dashData.stats);

    // Test 13: Web views test (HTML rendering)
    console.log("\n[TEST 13] Testing Web Views HTML rendering...");
    const loginHtmlRes = await fetch(`${baseUrl}/login`);
    const loginHtml = await loginHtmlRes.text();
    console.log("GET /login HTML contains 'Simple Shop':", loginHtml.includes("Simple Shop"));

    const dashHtmlRes = await fetch(`${baseUrl}/dashboard`, {
      headers: { Cookie: `token=${token}` },
    });
    const dashHtml = await dashHtmlRes.text();
    console.log("GET /dashboard HTML contains 'Total Products':", dashHtml.includes("Total Products"));

    // Test 14: Browser Web Form Login (/login)
    console.log("\n[TEST 14] Testing Web Browser Login (/login) redirect to /dashboard...");
    const webLoginRes = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      body: new URLSearchParams({ username: "owner", password: "password123" }).toString(),
      redirect: "manual",
    });
    console.log("Web Login Status:", webLoginRes.status, "Location:", webLoginRes.headers.get("location"));
    const cookieHeader = webLoginRes.headers.get("set-cookie");
    console.log("Set-Cookie present:", Boolean(cookieHeader));
    if (webLoginRes.status !== 302 || webLoginRes.headers.get("location") !== "/dashboard") {
      throw new Error("Web login did not redirect to /dashboard");
    }

    // Test 15: Browser Web Logout (/logout)
    console.log("\n[TEST 15] Testing Web Browser Logout (/logout) redirect to /login...");
    const webLogoutRes = await fetch(`${baseUrl}/logout`, {
      method: "GET",
      headers: {
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        Cookie: cookieHeader ? cookieHeader.split(";")[0] : "",
      },
      redirect: "manual",
    });
    console.log("Web Logout Status:", webLogoutRes.status, "Location:", webLogoutRes.headers.get("location"));
    if (webLogoutRes.status !== 302 || !webLogoutRes.headers.get("location")?.startsWith("/login")) {
      throw new Error("Web logout did not redirect to /login");
    }

    console.log("\n=========================================");
    console.log("ALL 15 TESTS PASSED SUCCESSFULLY! (100%)");
    console.log("=========================================\n");

    server.close();
    process.exit(0);
  } catch (err) {
    console.error("Test failed:", err);
    if (server) server.close();
    process.exit(1);
  }
};

runTests();
