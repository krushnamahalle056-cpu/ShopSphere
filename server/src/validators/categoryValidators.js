import { body } from "express-validator";

const buildRules = (isUpdate) => {
  const field = (name) => (isUpdate ? body(name).optional() : body(name));

  return [
    field("name")
      .trim()
      .notEmpty()
      .withMessage("Category name is required")
      .bail()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be 2 to 50 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage("Description cannot exceed 300 characters"),
    body("parent")
      .optional({ values: "null" })
      .isMongoId()
      .withMessage("Invalid parent category id"),
    body("image.url")
      .optional()
      .isURL({ protocols: ["https"], require_protocol: true })
      .withMessage("Image URL must be a valid https URL"),
    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be true or false"),
  ];
};

export const createCategoryRules = buildRules(false);
export const updateCategoryRules = buildRules(true);
