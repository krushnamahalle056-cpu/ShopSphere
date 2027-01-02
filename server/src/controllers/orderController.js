import asyncHandler from "../utils/asyncHandler.js";
import * as orderService from "../services/orderService.js";
import {
  sendOrderConfirmationEmail,
  sendOrderCancelledEmail,
} from "../services/emailService.js";

export const previewOrder = asyncHandler(async (req, res) => {
  const preview = await orderService.previewCheckout(
    req.user._id,
    req.body?.couponCode,
  );
  res.status(200).json({ success: true, data: preview });
});

export const placeOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, couponCode } = req.body;
  const order = await orderService.placeOrder(req.user._id, {
    addressId,
    paymentMethod,
    couponCode,
  });

  // Cash on delivery orders are confirmed at once. Online orders get their email after the payment.
  // The email is sent in the background: we do not wait for it.
  if (order.paymentMethod === "cod") sendOrderConfirmationEmail(order._id);

  res
    .status(201)
    .json({
      success: true,
      message: "Order placed successfully",
      data: { order },
    });
});

export const getOrders = asyncHandler(async (req, res) => {
  const { orders, pagination } = await orderService.listMyOrders(
    req.user._id,
    req.query,
  );
  res.status(200).json({ success: true, data: { orders }, pagination });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getMyOrder(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { order } });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(
    req.user._id,
    req.params.id,
    req.body?.reason,
  );
  sendOrderCancelledEmail(order._id);
  res
    .status(200)
    .json({ success: true, message: "Order cancelled", data: { order } });
});
