import { body } from "express-validator";

export const addItemRules = [
  body("productId").isMongoId().withMessage("Valid productId is required"),
  body("quantity")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Quantity must be a whole number from 1 to 10"),
];

export const updateItemRules = [
  body("quantity")
    .isInt({ min: 1, max: 10 })
    .withMessage("Quantity must be a whole number from 1 to 10"),
];
