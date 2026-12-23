// Phase 10 will replace this with real email sending using Nodemailer.
export const sendPasswordResetEmail = async (user, resetUrl) => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Email sending is not configured yet");
  }
  // DEVELOPMENT ONLY: print the link so it can be tested in Postman
  console.log(`[DEV ONLY] Password reset link for ${user.email}: ${resetUrl}`);
};
