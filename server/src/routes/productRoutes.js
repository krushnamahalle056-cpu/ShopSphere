import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import {
  createProductRules,
  updateProductRules,
  listProductRules,
} from "../validators/productValidators.js";

const router = Router();

// Public
router.get("/", listProductRules, validate, getProducts);
router.get("/:idOrSlug", getProduct);

// Admin only
router.post(
  "/",
  protect,
  authorize("admin"),
  createProductRules,
  validate,
  createProduct,
);
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  idParamRule,
  updateProductRules,
  validate,
  updateProduct,
);
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  idParamRule,
  validate,
  deleteProduct,
);

export default router;
