import api from "./api.js";

export const fetchWishlist = () => api.get("/wishlist").then((res) => res.data);

export const addWishlistItem = (productId) =>
  api.post(`/wishlist/${productId}`).then((res) => res.data);

export const removeWishlistItem = (productId) =>
  api.delete(`/wishlist/${productId}`).then((res) => res.data);
