import { Router } from "express";
import {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
} from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { productIdParamRule } from "../validators/commonValidators.js";
import { addItemRules, updateItemRules } from "../validators/cartValidators.js";

const router = Router();

// Every cart route needs a logged-in user
router.use(protect);

router.get("/", getCart);
router.delete("/", clearCart);
router.post("/items", addItemRules, validate, addItem);
router.patch(
  "/items/:productId",
  productIdParamRule,
  updateItemRules,
  validate,
  updateItem,
);
router.delete("/items/:productId", productIdParamRule, validate, removeItem);

export default router;
