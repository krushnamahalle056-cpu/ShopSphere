import { Router } from "express";
import {
  getReviews,
  getMyReview,
  createReview,
  updateReview,
  deleteReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import {
  productIdRule,
  listReviewRules,
  createReviewRules,
  updateReviewRules,
} from "../validators/reviewValidators.js";

const router = Router();

// Public
router.get(
  "/product/:productId",
  productIdRule,
  listReviewRules,
  validate,
  getReviews,
);

// Logged-in users
router.get(
  "/product/:productId/mine",
  protect,
  productIdRule,
  validate,
  getMyReview,
);
router.post(
  "/product/:productId",
  protect,
  productIdRule,
  createReviewRules,
  validate,
  createReview,
);
router.patch(
  "/:id",
  protect,
  idParamRule,
  updateReviewRules,
  validate,
  updateReview,
);
router.delete("/:id", protect, idParamRule, validate, deleteReview);

export default router;
