import axios from "axios";
import { getToken } from "../utils/tokenStorage.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  timeout: 15000,
});

// Attach the login token to every request (if there is one)
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn every failure into one simple Error with a readable message
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.request
        ? "Cannot reach the server. Please check your connection and try again."
        : error.message);

    const apiError = new Error(message);
    apiError.status = error.response?.status;
    apiError.errors = error.response?.data?.errors; // field-level messages
    return Promise.reject(apiError);
  },
);

export default api;
