import ApiError from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Converts errors from libraries into clean ApiErrors
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError(400, "Validation failed", errors);
  }
  if (err.name === "CastError") {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return new ApiError(409, `${field} already exists`);
  }
  if (err.name === "JsonWebTokenError") {
    return new ApiError(401, "Invalid token. Please log in again.");
  }
  if (err.name === "TokenExpiredError") {
    return new ApiError(401, "Your session has expired. Please log in again.");
  }
  if (err.type === "entity.parse.failed") {
    return new ApiError(400, "Invalid JSON in request body");
  }
  if (err.name === "MulterError") {
    const messages = {
      LIMIT_FILE_SIZE: "Each image must be 5 MB or smaller",
      LIMIT_FILE_COUNT: "You can upload at most 5 images at a time",
      LIMIT_UNEXPECTED_FILE:
        "Use the field name 'images' and upload at most 5 files",
    };
    return new ApiError(400, messages[err.code] || err.message);
  }
  return err;
};

export const errorHandler = (err, req, res, next) => {
  const error = normalizeError(err);
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  if (statusCode === 500) {
    console.error("Server error:", err.message);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && isProduction
        ? "Something went wrong"
        : error.message,
    ...(error.errors && { errors: error.errors }),
    ...(!isProduction && { stack: err.stack }),
  });
};
