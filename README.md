# Simple Shop Management System

**Version:** 1.0  
**Prepared by:** Eng. Eyad Seleman  
**Architectural Pattern:** Model-View-Controller (MVC)  
**Technology Stack:** Node.js, Express 5, MongoDB (Mongoose), EJS, Bootstrap 5, Multer, JWT  

---

## 📋 Overview & Purpose

The **Simple Shop Management System** is a centralized web application designed to streamline internal retail operations for small-to-medium businesses:
1. **Item Manager:** Stores, organizes, and updates items with categories, prices, and uploaded photos.
2. **Order Managers:** Receives and manually manages incoming customer orders (walk-in, phone, chat) through status workflows (`Pending` &rarr; `In Progress` &rarr; `Completed`).
3. **Shop Owner:** Oversees shop performance, accesses category and order reports, and manages employee user accounts with role-based access.

---

## 📁 MVC Folder Structure

```text
store/
├── src/
│   ├── config/                     # Configuration modules
│   │   └── db.js                   # Mongoose connection setup
│   ├── controllers/                # Business logic and request handlers
│   │   ├── auth.controller.js      # Signin, signup, signout, change password
│   │   ├── category.controller.js  # Category CRUD operations
│   │   ├── order.controller.js     # Orders CRUD, opened orders, status transitions
│   │   ├── product.controller.js   # Product catalog, image uploads, filters
│   │   ├── report.controller.js    # Reports (by category, day & status, dashboard KPIs)
│   │   └── user.controller.js      # User management, account activation toggle
│   ├── middlewares/                # Custom Express middlewares
│   │   ├── auth.middleware.js      # JWT token & cookie authentication
│   │   ├── errorHandler.js         # Centralized error handling and 404 router
│   │   ├── role.middleware.js      # Role-Based Access Control (RBAC)
│   │   └── upload.middleware.js    # Multer configuration for product photos
│   ├── models/                     # Mongoose database models (PRD schema)
│   │   ├── category.model.js       # Category entity schema
│   │   ├── order.model.js          # Order entity schema with history & product items
│   │   ├── product.model.js        # Product entity schema with photos & category ref
│   │   └── user.model.js           # User entity schema with bcrypt password hashing
│   ├── routes/                     # Express route definitions
│   │   ├── auth.routes.js          # Authentication endpoints
│   │   ├── category.routes.js      # Category routes
│   │   ├── index.routes.js         # Master router (API and Web Views)
│   │   ├── order.routes.js         # Order routes
│   │   ├── product.routes.js       # Product routes
│   │   ├── report.routes.js        # Report routes
│   │   └── user.routes.js          # User management routes
│   ├── seeds/                      # Database initialization
│   │   └── seedData.js             # Initial demo accounts, products, orders
│   ├── utils/                      # Helper utilities
│   │   └── request.js              # API vs Web view request detector
│   ├── views/                      # EJS server-rendered templates (Web UI)
│   │   ├── auth/
│   │   │   └── login.ejs           # Employee login interface
│   │   ├── categories/
│   │   │   └── index.ejs           # Category management dashboard
│   │   ├── dashboard/
│   │   │   └── index.ejs           # KPI overview dashboard
│   │   ├── orders/
│   │   │   ├── create.ejs          # Manual order entry form
│   │   │   ├── detail.ejs          # Order invoice & status timeline history
│   │   │   └── index.ejs           # Opened & all orders board
│   │   ├── partials/
│   │   │   ├── alerts.ejs          # Flash message alerts
│   │   │   ├── error.ejs           # Error display page
│   │   │   ├── footer.ejs          # Common footer
│   │   │   ├── header.ejs          # Common HTML head and Bootstrap CDN
│   │   │   └── navbar.ejs          # Dynamic role-aware navigation bar
│   │   ├── products/
│   │   │   ├── detail.ejs          # Product details & photo gallery
│   │   │   ├── form.ejs            # Add/Edit product form with upload
│   │   │   └── index.ejs           # Product catalog with category filter
│   │   ├── reports/
│   │   │   ├── orders.ejs          # Orders by day & status performance report
│   │   │   └── products.ejs        # Products by category availability report
│   │   └── users/
│   │       └── index.ejs           # Shop Owner user management
│   ├── app.js                      # Express app initialization & middleware stack
│   └── server.js                   # Application bootstrap & entrypoint
├── public/                         # Public static files
│   ├── css/
│   │   └── style.css               # Custom theme styles
│   ├── images/
│   │   ├── default-product.png     # Default product image placeholder
│   │   └── default-product.svg
│   ├── js/
│   │   └── main.js                 # Front-end UI helper scripts
│   └── uploads/                    # Uploaded product photos
├── .env                            # Environment variables (local)
├── .env.example                    # Environment template
├── .gitignore                      # Git ignored files
├── package.json                    # Project dependencies and npm scripts
├── test_endpoints.js               # Comprehensive 13-point test suite
└── README.md
```

---

## 🗄️ Database Schemas (PRD Specifications)

### 1. User (`users`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique identifier |
| `fullname` | String | Required, Trim | Full employee name |
| `username` | String | Required, Unique, Lowercase | Login username |
| `password` | String | Required, Hashed | Bcrypt hashed password |
| `userRole` | String | Enum | `'Shop Owner'`, `'Item Manager'`, `'Order Manager'` |
| `isActive` | Boolean | Default: `true` | Account active flag |

### 2. Category (`categories`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique identifier |
| `categoryName` | String | Required, Unique, Trim | Category label |

### 3. Product (`products`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique identifier |
| `productName` | String | Required, Trim | Name of the product |
| `price` | Number | Required, Min: 0 | Unit selling price |
| `photo` | [String] | Array | URLs/paths of uploaded photos |
| `category.categoryID` | ObjectId | Ref: Category | Reference to Category |
| `category.categoryName` | String | Required | Category name cache |

### 4. Order (`orders`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique identifier |
| `customer.customerName` | String | Required | Customer full name |
| `customer.customerPhone` | String | Required | Customer phone number |
| `customer.customerAddress` | String | Required | Delivery/walk-in address |
| `products[]` | Array | Min: 1 item | Line items |
| `products[].productID` | ObjectId | Ref: Product | Reference to Product |
| `products[].productName` | String | Required | Name of the product |
| `products[].quanttity` | Number | Default: 1 | Quantity ordered |
| `products[].peicePrice` | Number | Required | Unit price at time of order |
| `status[]` | Array | History log | Status transition history |
| `status[].statusName` | String | Enum | `'Pending'`, `'In Progress'`, `'Completed'`, `'Cancelled'` |
| `status[].statusDateTime` | Date | Default: `Date.now` | Timestamp of status change |
| `orderDateTime` | Date | Default: `Date.now` | Order registration date |

---

## 👥 User Roles & Permissions

| Role | Catalog & Categories | Orders Handling | User Management | Reports |
|---|:---:|:---:|:---:|:---:|
| **Shop Owner** | Full Access | Full Access | Full Access (Create, Activate, Deactivate, Reset Password) | Full Access |
| **Item Manager** | Full Access (Add, Edit, Delete, Photos) | View Only | No Access | Products by Category |
| **Order Manager** | View Only | Full Access (Create Order, Change Status) | No Access | Orders by Day & Status |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) running locally on port 27017

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file (or copy from `.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_CONNECTION=mongodb://localhost:27017/store_db
JWT_SECRET=store_management_system_jwt_secret_key_2026
```

### 4. Seed Initial Data
Populates default accounts, categories, products, and sample orders:
```bash
npm run seed
```

**Pre-seeded Demo Credentials (Password: `password123`):**
- **Shop Owner:** Username: `owner`
- **Item Manager:** Username: `itemmgr`
- **Order Manager:** Username: `ordermgr`

### 5. Run the Server
- **Development Mode** (with Nodemon):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

### 6. Run Automated Tests
```bash
npm test
```

### 7. Test the API with Postman
Import `postman_collection.json` and `postman_environment.json` into Postman, select the **Simple Shop - Local** environment, then run the full collection in order. The collection uses the seeded Shop Owner credentials and automatically saves the sign-in token and IDs for resources it creates.

The collection covers authentication, user management, categories, products, orders, and reports. It creates uniquely named test users/categories/products and an order, then removes the test product and category and deactivates the test user. The order remains in the database because the API does not expose an order-delete endpoint. Keep the MongoDB connection and local server running while executing it; run `npm run seed` first if the demo account or category data is missing.

Access the Web Portal in your browser:  
👉 **http://localhost:5000**

---

## 📡 API Endpoints Reference

### 🔐 Users & Authentication
| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `POST` | `/api/users/signup` | Public / Shop Owner | Register a new user |
| `POST` | `/api/users/signin` | Public | Sign in and retrieve JWT token |
| `POST` | `/api/auth/signout` | Authenticated | Sign out and clear session |
| `GET` | `/api/users` | Shop Owner | List all users |
| `GET` | `/api/users/:id` | Shop Owner | Get user details |
| `PATCH`| `/api/users/:id/status` | Shop Owner | Activate / deactivate employee account |
| `PATCH`| `/api/users/:id/change-password` | Shop Owner / Self | Change user password |

### 🏷️ Categories
| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `GET` | `/api/categories` | Authenticated | List all categories |
| `GET` | `/api/categories/:id` | Authenticated | Get single category |
| `POST` | `/api/categories` | Item Manager, Shop Owner | Add new category |
| `PUT` | `/api/categories/:id` | Item Manager, Shop Owner | Update category |
| `DELETE`| `/api/categories/:id` | Item Manager, Shop Owner | Delete category |

### 📦 Products
| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `GET` | `/api/products` | Authenticated | List all products (with `categoryId` and `search` query filters) |
| `GET` | `/api/products/:id` | Authenticated | Get single product |
| `POST` | `/api/products` | Item Manager, Shop Owner | Add new product (supports multiple photo uploads) |
| `PUT` | `/api/products/:id` | Item Manager, Shop Owner | Update product and upload new photos |
| `DELETE`| `/api/products/:id` | Item Manager, Shop Owner | Delete product |

### 📝 Orders
| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `GET` | `/api/orders/opened` | Authenticated | List all opened orders (`Pending`, `In Progress`) |
| `GET` | `/api/orders` | Authenticated | List all orders (with `date` and `status` query filters) |
| `GET` | `/api/orders/:id` | Authenticated | Show one order invoice with status history |
| `POST` | `/api/orders` | Order Manager, Shop Owner | Add new customer order |
| `PATCH`| `/api/orders/:id/status` | Order Manager, Shop Owner | Edit order status (appends timestamped status) |

### 📊 Reports
| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `GET` | `/api/reports/products-by-category` | Authenticated | Show products belonging to one category |
| `GET` | `/api/reports/orders` | Authenticated | Show orders in a specific day and/or status |
| `GET` | `/api/reports/dashboard` | Authenticated | Get KPI metrics (revenue, opened orders, counts) |

---

## 🖥️ Web User Interface (MVC Views)

The application provides a responsive, web interface with:
- **Dashboard:** Real-time KPI summary cards, quick role actions, recent orders, and recent items.
- **Product Catalog:** Filter by category, real-time search, photo badges, details page with photo gallery preview.
- **Product Form:** Drag-and-drop / multiple photo file upload with Multer.
- **Order Management:** Toggle between "Opened Orders" and "All Orders", live status indicators, print invoice option.
- **Order Registration Form:** Dynamic product row selector, auto-filled unit prices, real-time grand total calculation.
- **Order Detail & Timeline:** Visual chronological status history showing who changed what and when.
- **User Management:** Shop Owner control center to activate/deactivate accounts and reset employee credentials.
- **Printable Reports:** Clean print-optimized layout for product catalogs and daily sales summaries.
