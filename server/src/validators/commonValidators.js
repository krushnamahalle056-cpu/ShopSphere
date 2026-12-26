import { param } from "express-validator";

export const idParamRule = param("id").isMongoId().withMessage("Invalid id");

export const productIdParamRule = param("productId")
  .isMongoId()
  .withMessage("Invalid product id");
