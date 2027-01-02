import api from "./api.js";

export const fetchDashboard = (days) =>
  api.get("/admin/dashboard", { params: { days } }).then((res) => res.data);

export const fetchAdminOrders = (params) =>
  api.get("/admin/orders", { params }).then((res) => res.data);

export const fetchAdminOrder = (orderId) =>
  api.get(`/admin/orders/${orderId}`).then((res) => res.data);

export const updateAdminOrderStatus = (orderId, status, note) =>
  api
    .patch(
      `/admin/orders/${orderId}/status`,
      note ? { status, note } : { status },
    )
    .then((res) => res.data);

export const fetchAdminCustomers = (params) =>
  api.get("/admin/customers", { params }).then((res) => res.data);

export const setCustomerActive = (customerId, isActive) =>
  api
    .patch(`/admin/customers/${customerId}/status`, { isActive })
    .then((res) => res.data);

/* Coupons */
export const fetchAdminCoupons = () =>
  api.get("/admin/coupons").then((res) => res.data);

export const createAdminCoupon = (payload) =>
  api.post("/admin/coupons", payload).then((res) => res.data);

export const updateAdminCoupon = (couponId, payload) =>
  api.patch(`/admin/coupons/${couponId}`, payload).then((res) => res.data);

export const deleteAdminCoupon = (couponId) =>
  api.delete(`/admin/coupons/${couponId}`).then((res) => res.data);

/* Reviews */
export const fetchAdminReviews = (params) =>
  api.get("/admin/reviews", { params }).then((res) => res.data);
