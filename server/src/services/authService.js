import crypto from "node:crypto";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";
import { sendPasswordResetEmail } from "./emailService.js";

export const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  // role is NOT taken from the request, so it is always "customer"
  const user = await User.create({ name, email, password });
  return { user, token: generateToken(user._id) };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  const passwordMatches = user && (await user.comparePassword(password));

  // Same message for wrong email and wrong password
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) {
    throw new ApiError(403, "This account has been deactivated");
  }

  return { user, token: generateToken(user._id) };
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  // Do nothing if the user does not exist. The caller sends the same reply either way.
  if (!user || !user.isActive) return;

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(user, resetUrl);
  } catch (error) {
    // Do not leave a usable token behind if the email could not be sent
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(
      500,
      "Could not send the reset email. Please try again later.",
    );
  }
};

export const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) {
    throw new ApiError(400, "Reset link is invalid or has expired");
  }

  user.password = newPassword; // hashed automatically by the model
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return { user, token: generateToken(user._id) };
};
