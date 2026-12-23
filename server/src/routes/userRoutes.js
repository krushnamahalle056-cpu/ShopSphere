import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  updateProfileRules,
  changePasswordRules,
} from "../validators/authValidators.js";

const router = Router();

// Every route in this file needs a logged-in user
router.use(protect);

router.get("/profile", getProfile);
router.patch("/profile", updateProfileRules, validate, updateProfile);
router.patch("/change-password", changePasswordRules, validate, changePassword);

export default router;
