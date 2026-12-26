export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

// Returns an error message, or "" if the password is fine
export const validatePassword = (password) => {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Za-z]/.test(password)) return "Password must contain a letter";
  if (!/\d/.test(password)) return "Password must contain a number";
  return "";
};

// Turns the backend's [{ field, message }] list into { field: message }
export const fieldErrorsFrom = (error) =>
  Object.fromEntries((error.errors || []).map((e) => [e.field, e.message]));
