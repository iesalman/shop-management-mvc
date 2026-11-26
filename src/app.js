import express from "express";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import routes from "./routes/index.routes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();

const createApp = () => {
  const app = express();

  // Basic Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(methodOverride("_method"));

  // Static Assets
  app.use(express.static(path.resolve("public")));

  // View Engine Setup (EJS)
  app.set("view engine", "ejs");
  app.set("views", path.resolve("src/views"));

  // Global template variables & view helpers
  app.use((req, res, next) => {
    res.locals.currentUser = req.user || null;
    res.locals.error = req.query.error || null;
    res.locals.success = req.query.success || null;
    res.locals.activeMenu = "";
    res.locals.formatCurrency = (amount) => {
      return Number(amount || 0).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
      });
    };
    res.locals.formatDate = (date) => {
      if (!date) return "";
      return new Date(date).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };
    next();
  });

  // Mount Application Routes
  app.use(routes);

  // Error Handling Middlewares
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const bootstrap = async () => {
  const app = createApp();

  // Connect to Database
  await connectDB();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`Simple Shop Management System running`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`=========================================`);
  });

  return app;
};

export { createApp };
export default bootstrap;

