import asyncHandler from "../utils/asyncHandler.js";
import * as userService from "../services/userService.js";

export const getProfile = (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body ?? {}; // role, email etc. are ignored
  const user = await userService.updateProfile(req.user._id, { name, phone });

  res.status(200).json({
    success: true,
    message: "Profile updated",
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const { user, token } = await userService.changePassword(
    req.user._id,
    currentPassword,
    newPassword,
  );

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: { user, token },
  });
});
