import { body, query } from "express-validator";

const buildRules = (isUpdate) => {
  const field = (name) => (isUpdate ? body(name).optional() : body(name));

  return [
    field("name")
      .trim()
      .notEmpty()
      .withMessage("Product name is required")
      .bail()
      .isLength({ min: 2, max: 120 })
      .withMessage("Name must be 2 to 120 characters"),
    field("description")
      .trim()
      .notEmpty()
      .withMessage("Description is required")
      .bail()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters"),
    field("price")
      .isFloat({ min: 0.01 })
      .withMessage("Price must be a number greater than 0"),
    field("category").isMongoId().withMessage("Valid category id is required"),
    body("discountPercentage")
      .optional()
      .isInt({ min: 0, max: 90 })
      .withMessage("Discount must be a whole number from 0 to 90"),
    body("brand")
      .optional()
      .trim()
      .isLength({ max: 60 })
      .withMessage("Brand cannot exceed 60 characters"),
    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Stock must be a whole number, 0 or more"),
    body("images")
      .optional()
      .isArray({ max: 8 })
      .withMessage("images must be an array of at most 8 items"),
    body("images.*.url")
      .isURL({ protocols: ["https"], require_protocol: true })
      .withMessage("Each image url must be a valid https URL"),
    body("isFeatured")
      .optional()
      .isBoolean()
      .withMessage("isFeatured must be true or false"),
    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be true or false"),
  ];
};

export const createProductRules = buildRules(false);
export const updateProductRules = buildRules(true);

// Checks only. Query values are converted inside the service.
export const listProductRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be 1 or more"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be 1 to 50"),
  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("minPrice must be 0 or more"),
  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("maxPrice must be 0 or more"),
  query("sort")
    .optional()
    .isIn(["newest", "price_asc", "price_desc", "rating", "popular"])
    .withMessage(
      "sort must be one of: newest, price_asc, price_desc, rating, popular",
    ),
];
