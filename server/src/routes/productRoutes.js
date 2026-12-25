import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import {
  uploadImages,
  deleteImage,
} from "../controllers/productImageController.js";
import { protect, authorize } from "../middleware/auth.js";
import { productImagesUpload } from "../middleware/upload.js";
import validate from "../middleware/validate.js";
import { idParamRule } from "../validators/commonValidators.js";
import { deleteImageRules } from "../validators/imageValidators.js";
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

// Admin only: product images. Login and role are checked BEFORE the file is read.
router.post(
  "/:id/images",
  protect,
  authorize("admin"),
  idParamRule,
  validate,
  productImagesUpload,
  uploadImages,
);
router.delete(
  "/:id/images",
  protect,
  authorize("admin"),
  idParamRule,
  deleteImageRules,
  validate,
  deleteImage,
);

export default router;
