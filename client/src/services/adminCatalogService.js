import api from "./api.js";

/* Products */
export const fetchAdminProducts = (params) =>
  api.get("/admin/products", { params }).then((res) => res.data);

export const fetchAdminProduct = (productId) =>
  api.get(`/admin/products/${productId}`).then((res) => res.data);

export const createProduct = (payload) =>
  api.post("/products", payload).then((res) => res.data);

export const updateProduct = (productId, payload) =>
  api.patch(`/products/${productId}`, payload).then((res) => res.data);

export const uploadProductImages = (productId, files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file)); // the field name must be "images"
  return api
    .post(`/products/${productId}/images`, formData, { timeout: 60000 }) // uploads can be slow
    .then((res) => res.data);
};

export const deleteProductImage = (productId, publicId) =>
  api
    .delete(`/products/${productId}/images`, { params: { publicId } })
    .then((res) => res.data);

/* Categories */
export const fetchAdminCategories = () =>
  api.get("/admin/categories").then((res) => res.data);

export const createCategory = (payload) =>
  api.post("/categories", payload).then((res) => res.data);

export const updateCategory = (categoryId, payload) =>
  api.patch(`/categories/${categoryId}`, payload).then((res) => res.data);

export const deleteCategory = (categoryId) =>
  api.delete(`/categories/${categoryId}`).then((res) => res.data);
