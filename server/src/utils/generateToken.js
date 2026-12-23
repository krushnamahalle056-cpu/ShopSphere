import jwt from "jsonwebtoken";

// Only the user id goes in the token. The role is always read from the database.
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

export default generateToken;
