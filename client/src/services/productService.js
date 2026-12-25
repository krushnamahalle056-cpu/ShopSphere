import api from "./api.js";

export const getProducts = (params) =>
  api.get("/products", { params }).then((res) => res.data);

export const getProduct = (idOrSlug) =>
  api.get(`/products/${idOrSlug}`).then((res) => res.data);
