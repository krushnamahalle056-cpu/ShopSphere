import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

export const updateProfile = async (userId, { name, phone }) => {
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;

  // Only name and phone can change here. Role, email and password cannot.
  return User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }
  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      "New password must be different from the current password",
    );
  }

  user.password = newPassword;
  await user.save();

  // Old tokens stop working, so a fresh one is returned
  return { user, token: generateToken(user._id) };
};
