import { query } from "express-validator";

export const deleteImageRules = [
  query("publicId")
    .isString()
    .withMessage("publicId query parameter is required")
    .bail()
    .notEmpty()
    .withMessage("publicId query parameter is required"),
];
