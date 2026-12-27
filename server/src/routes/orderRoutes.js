import { Router } from "express";
import {
  previewOrder,
  placeOrder,
  getOrders,
  getOrder,
  cancelOrder,
} from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import {
  previewRules,
  placeOrderRules,
  cancelOrderRules,
  listOrderRules,
} from "../validators/orderValidators.js";

const router = Router();

router.use(protect);

router.post("/preview", previewRules, validate, previewOrder);
router.post("/", placeOrderRules, validate, placeOrder);
router.get("/", listOrderRules, validate, getOrders);
router.get("/:id", idParamRule, validate, getOrder);
router.patch(
  "/:id/cancel",
  idParamRule,
  cancelOrderRules,
  validate,
  cancelOrder,
);

export default router;
