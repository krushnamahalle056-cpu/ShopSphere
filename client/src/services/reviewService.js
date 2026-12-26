import api from "./api.js";

export const getReviews = (productId, params) =>
  api.get(`/reviews/product/${productId}`, { params }).then((res) => res.data);

export const getMyReview = (productId) =>
  api.get(`/reviews/product/${productId}/mine`).then((res) => res.data);

export const createReview = (productId, payload) =>
  api.post(`/reviews/product/${productId}`, payload).then((res) => res.data);

export const updateReview = (reviewId, payload) =>
  api.patch(`/reviews/${reviewId}`, payload).then((res) => res.data);

export const deleteReview = (reviewId) =>
  api.delete(`/reviews/${reviewId}`).then((res) => res.data);
