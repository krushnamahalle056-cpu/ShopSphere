import api from "./api.js";

export const fetchCart = () => api.get("/cart").then((res) => res.data);

export const addCartItem = (productId, quantity = 1) =>
  api.post("/cart/items", { productId, quantity }).then((res) => res.data);

export const updateCartItem = (productId, quantity) =>
  api.patch(`/cart/items/${productId}`, { quantity }).then((res) => res.data);

export const removeCartItem = (productId) =>
  api.delete(`/cart/items/${productId}`).then((res) => res.data);
