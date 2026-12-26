import { body, param, query } from "express-validator";

export const productIdRule = param("productId")
  .isMongoId()
  .withMessage("Invalid product id");

export const listReviewRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be 1 or more"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be 1 to 50"),
];

export const createReviewRules = [
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be a whole number from 1 to 5"),
  body("comment")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),
];

export const updateReviewRules = [
  body("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be a whole number from 1 to 5"),
  body("comment")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),
];
