import { Router } from "express";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../controllers/wishlistController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { productIdParamRule } from "../validators/commonValidators.js";

const router = Router();

router.use(protect);

router.get("/", getWishlist);
router.post("/:productId", productIdParamRule, validate, addToWishlist);
router.delete("/:productId", productIdParamRule, validate, removeFromWishlist);

export default router;
