import asyncHandler from "../utils/asyncHandler.js";
import * as dashboardService from "../services/dashboardService.js";
import {
  sendOrderStatusEmail,
  sendOrderCancelledEmail,
} from "../services/emailService.js";
import * as adminService from "../services/adminService.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(
    Number(req.query.days) || 7,
  );
  res.status(200).json({ success: true, data: stats });
});

/* Orders */
export const getOrders = asyncHandler(async (req, res) => {
  const { orders, pagination } = await adminService.listOrders(req.query);
  res.status(200).json({ success: true, data: { orders }, pagination });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await adminService.getOrder(req.params.id);
  res.status(200).json({ success: true, data: { order } });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await adminService.updateOrderStatus(
    req.params.id,
    req.body.status,
    req.body.note,
  );

  // Tell the customer about the big steps (in the background)
  if (order.status === "cancelled") sendOrderCancelledEmail(order._id);
  else if (["shipped", "delivered"].includes(order.status))
    sendOrderStatusEmail(order._id);

  res
    .status(200)
    .json({ success: true, message: "Order status updated", data: { order } });
});

/* Customers */
export const getCustomers = asyncHandler(async (req, res) => {
  const { customers, pagination } = await adminService.listCustomers(req.query);
  res.status(200).json({ success: true, data: { customers }, pagination });
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await adminService.setCustomerStatus(
    req.params.id,
    req.body.isActive,
  );
  res.status(200).json({
    success: true,
    message: customer.isActive
      ? "Customer account activated"
      : "Customer account deactivated",
    data: { customer },
  });
});

/* Products and categories */
export const getProducts = asyncHandler(async (req, res) => {
  const { products, pagination } = await adminService.listProducts(req.query);
  res.status(200).json({ success: true, data: { products }, pagination });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await adminService.getProduct(req.params.id);
  res.status(200).json({ success: true, data: { product } });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await adminService.listCategories();
  res.status(200).json({ success: true, data: { categories } });
});

/* Coupons */
export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await adminService.listCoupons();
  res.status(200).json({ success: true, data: { coupons } });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await adminService.createCoupon(req.body);
  res
    .status(201)
    .json({ success: true, message: "Coupon created", data: { coupon } });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await adminService.updateCoupon(req.params.id, req.body);
  res
    .status(200)
    .json({ success: true, message: "Coupon updated", data: { coupon } });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await adminService.deleteCoupon(req.params.id);
  res.status(200).json({ success: true, message: "Coupon deleted" });
});

/* Reviews */
export const getReviews = asyncHandler(async (req, res) => {
  const { reviews, pagination } = await adminService.listReviews(req.query);
  res.status(200).json({ success: true, data: { reviews }, pagination });
});
