import { param } from "express-validator";

export const idParamRule = param("id").isMongoId().withMessage("Invalid id");
