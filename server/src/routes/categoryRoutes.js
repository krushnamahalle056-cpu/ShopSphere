import { Router } from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import {
  createCategoryRules,
  updateCategoryRules,
} from "../validators/categoryValidators.js";

const router = Router();

router.get("/", getCategories);

router.post(
  "/",
  protect,
  authorize("admin"),
  createCategoryRules,
  validate,
  createCategory,
);
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  idParamRule,
  updateCategoryRules,
  validate,
  updateCategory,
);
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  idParamRule,
  validate,
  deleteCategory,
);

export default router;
