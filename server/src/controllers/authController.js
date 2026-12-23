import asyncHandler from "../utils/asyncHandler.js";
import * as authService from "../services/authService.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body; // only these 3 fields are used
  const { user, token } = await authService.registerUser({
    name,
    email,
    password,
  });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user, token },
  });
});

// JWT is stateless: the frontend logs out by deleting the stored token
export const logout = (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const getMe = (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
};

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);

  // Same reply whether or not the email exists
  res.status(200).json({
    success: true,
    message: "If an account with that email exists, a reset link has been sent",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { user, token } = await authService.resetPassword(
    req.params.token,
    req.body.password,
  );

  res.status(200).json({
    success: true,
    message: "Password reset successful",
    data: { user, token },
  });
});
