import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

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
