import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/userController.js";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/addressController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  updateProfileRules,
  changePasswordRules,
} from "../validators/authValidators.js";
import {
  addressIdParamRule,
  createAddressRules,
  updateAddressRules,
} from "../validators/addressValidators.js";

const router = Router();

// Every route in this file needs a logged-in user
router.use(protect);

router.get("/profile", getProfile);
router.patch("/profile", updateProfileRules, validate, updateProfile);
router.patch("/change-password", changePasswordRules, validate, changePassword);

router.get("/addresses", getAddresses);
router.post("/addresses", createAddressRules, validate, addAddress);
router.patch(
  "/addresses/:addressId",
  addressIdParamRule,
  updateAddressRules,
  validate,
  updateAddress,
);
router.delete(
  "/addresses/:addressId",
  addressIdParamRule,
  validate,
  deleteAddress,
);

export default router;
