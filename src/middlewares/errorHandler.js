import { isApiRequest } from "../utils/request.js";

export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  console.error("Error occurred:", {
    url: req.originalUrl,
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });

  if (isApiRequest(req)) {
    return res.status(statusCode).json({
      success: false,
      message: err.message || "Internal Server Error",
      stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
  }

  res.status(statusCode).render("partials/error", {
    title: `Error ${statusCode}`,
    status: statusCode,
    message: err.message || "Something went wrong on our end.",
  });
};

