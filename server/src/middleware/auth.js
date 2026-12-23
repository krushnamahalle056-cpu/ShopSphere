import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// Checks that the request has a valid token and loads the user
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Please log in to access this resource");
  }

  const token = header.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid or expired

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new ApiError(
      401,
      "The user for this token no longer exists or is deactivated",
    );
  }
  if (user.changedPasswordAfter(decoded.iat)) {
    throw new ApiError(
      401,
      "Password was changed recently. Please log in again.",
    );
  }

  req.user = user;
  next();
});

// Allows only the given roles. Always use it AFTER protect.
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action"),
      );
    }
    next();
  };
