import { body, param } from "express-validator";

export const addressIdParamRule = param("addressId")
  .isMongoId()
  .withMessage("Invalid address id");

const buildRules = (isUpdate) => {
  const field = (name) => (isUpdate ? body(name).optional() : body(name));

  return [
    field("fullName")
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("Full name must be 2 to 60 characters"),
    field("phone")
      .trim()
      .matches(/^[6-9]\d{9}$/)
      .withMessage("Enter a valid 10-digit mobile number"),
    field("street")
      .trim()
      .isLength({ min: 5, max: 200 })
      .withMessage("Address must be 5 to 200 characters"),
    field("city")
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("City must be 2 to 60 characters"),
    field("state")
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("State must be 2 to 60 characters"),
    field("pincode")
      .trim()
      .matches(/^[1-9]\d{5}$/)
      .withMessage("Enter a valid 6-digit pincode"),
    body("country")
      .optional()
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("Country must be 2 to 60 characters"),
    body("isDefault")
      .optional()
      .isBoolean()
      .withMessage("isDefault must be true or false"),
  ];
};

export const createAddressRules = buildRules(false);
export const updateAddressRules = buildRules(true);
