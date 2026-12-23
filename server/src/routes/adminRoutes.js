import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// Every route in this file needs a logged-in admin
router.use(protect, authorize("admin"));

router.get("/check", (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome, admin ${req.user.name}`,
  });
});

export default router;
