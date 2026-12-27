import { body, query } from "express-validator";

const couponRule = body("couponCode")
  .optional({ values: "falsy" })
  .isString()
  .withMessage("Invalid coupon code")
  .bail()
  .trim()
  .isLength({ max: 20 })
  .withMessage("Invalid coupon code");

export const previewRules = [couponRule];

export const placeOrderRules = [
  body("addressId").isMongoId().withMessage("Please choose a delivery address"),
  body("paymentMethod")
    .optional()
    .isIn(["cod"])
    .withMessage("Only cash on delivery is available right now"),
  couponRule,
];

export const cancelOrderRules = [
  body("reason")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Reason cannot exceed 200 characters"),
];

export const listOrderRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be 1 or more"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be 1 to 50"),
];
