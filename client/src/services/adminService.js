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
