import api from "./api.js";

// couponCode is optional. An empty string means "no coupon".
export const previewOrder = (couponCode) =>
  api
    .post("/orders/preview", couponCode ? { couponCode } : {})
    .then((res) => res.data);

export const placeOrder = (payload) =>
  api.post("/orders", payload).then((res) => res.data);

export const fetchOrders = (params) =>
  api.get("/orders", { params }).then((res) => res.data);

export const fetchOrder = (orderId) =>
  api.get(`/orders/${orderId}`).then((res) => res.data);

export const cancelOrder = (orderId, reason) =>
  api
    .patch(`/orders/${orderId}/cancel`, reason ? { reason } : {})
    .then((res) => res.data);
