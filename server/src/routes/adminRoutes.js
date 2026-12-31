import { Router } from "express";
import {
  getDashboard,
  getOrders,
  getOrder,
  updateOrderStatus,
  getCustomers,
  updateCustomerStatus,
  getProducts,
  getProduct,
  getCategories,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getReviews,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import {
  dashboardRules,
  orderListRules,
  updateOrderStatusRules,
  customerListRules,
  customerStatusRules,
  productListRules,
  reviewListRules,
  createCouponRules,
  updateCouponRules,
} from "../validators/adminValidators.js";

const router = Router();

// Every route in this file needs a logged-in admin. The role is checked on the server each time.
router.use(protect, authorize("admin"));

router.get("/dashboard", dashboardRules, validate, getDashboard);

router.get("/orders", orderListRules, validate, getOrders);
router.get("/orders/:id", idParamRule, validate, getOrder);
router.patch(
  "/orders/:id/status",
  idParamRule,
  updateOrderStatusRules,
  validate,
  updateOrderStatus,
);

router.get("/customers", customerListRules, validate, getCustomers);
router.patch(
  "/customers/:id/status",
  idParamRule,
  customerStatusRules,
  validate,
  updateCustomerStatus,
);

router.get("/products", productListRules, validate, getProducts);
router.get("/products/:id", idParamRule, validate, getProduct);
router.get("/categories", getCategories);

router.get("/coupons", getCoupons);
router.post("/coupons", createCouponRules, validate, createCoupon);
router.patch(
  "/coupons/:id",
  idParamRule,
  updateCouponRules,
  validate,
  updateCoupon,
);
router.delete("/coupons/:id", idParamRule, validate, deleteCoupon);

router.get("/reviews", reviewListRules, validate, getReviews);

export default router;
