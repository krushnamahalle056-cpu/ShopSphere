import { body, query } from "express-validator";
import { ORDER_STATUSES } from "../models/Order.js";

const pageRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be 1 or more"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be 1 to 50"),
];

export const dashboardRules = [
  query("days")
    .optional()
    .isIn(["7", "30"])
    .withMessage("days must be 7 or 30"),
];

export const orderListRules = [
  ...pageRules,
  query("status").optional().isIn(ORDER_STATUSES).withMessage("Invalid status"),
];

// An admin cannot set an order back to "pending"
export const updateOrderStatusRules = [
  body("status")
    .isIn(ORDER_STATUSES.filter((status) => status !== "pending"))
    .withMessage("Invalid status"),
  body("note")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Note cannot exceed 200 characters"),
];

export const customerListRules = pageRules;

export const customerStatusRules = [
  body("isActive").isBoolean().withMessage("isActive must be true or false"),
];

export const productListRules = [
  ...pageRules,
  query("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("status must be active or inactive"),
  query("stock")
    .optional()
    .isIn(["low", "out"])
    .withMessage("stock must be low or out"),
  query("category").optional().isMongoId().withMessage("Invalid category id"),
];

export const reviewListRules = [
  ...pageRules,
  query("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("rating must be 1 to 5"),
];

const buildCouponRules = (isUpdate) => {
  const field = (name) => (isUpdate ? body(name).optional() : body(name));

  return [
    ...(isUpdate
      ? []
      : [
          body("code")
            .trim()
            .matches(/^[A-Za-z0-9_-]{3,20}$/)
            .withMessage("Code must be 3 to 20 letters, numbers, - or _"),
        ]),
    field("discountType")
      .isIn(["percentage", "flat"])
      .withMessage("discountType must be percentage or flat"),
    field("discountValue")
      .isFloat({ min: 0.01 })
      .withMessage("discountValue must be more than 0"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage("Description cannot exceed 200 characters"),
    body("minOrderAmount")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("minOrderAmount must be 0 or more"),
    body("maxDiscount")
      .optional({ values: "null" })
      .isFloat({ min: 0 })
      .withMessage("maxDiscount must be 0 or more"),
    body("expiresAt")
      .optional({ values: "null" })
      .isISO8601()
      .withMessage("expiresAt must be a valid date"),
    body("usageLimit")
      .optional({ values: "null" })
      .isInt({ min: 1 })
      .withMessage("usageLimit must be 1 or more"),
    body("perUserLimit")
      .optional()
      .isInt({ min: 1 })
      .withMessage("perUserLimit must be 1 or more"),
    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be true or false"),
  ];
};

export const createCouponRules = buildCouponRules(false);
export const updateCouponRules = buildCouponRules(true);
