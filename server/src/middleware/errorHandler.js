import ApiError from "../utils/ApiError.js";

// Runs when no route matches the request
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Runs whenever any code calls next(error) or throws
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  if (statusCode === 500) {
    console.error("Server error:", err.message);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && isProduction ? "Something went wrong" : err.message,
    ...(!isProduction && { stack: err.stack }),
  });
};
