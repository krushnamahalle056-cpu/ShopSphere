import crypto from "node:crypto";
import mongoose from "mongoose";
import Order, { CANCELLABLE_STATUSES } from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { round2 } from "../utils/money.js";
import { parsePagination, buildPagination } from "../utils/pagination.js";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../config/pricing.js";
import { getCart } from "./cartService.js";
import { evaluateCoupon } from "./couponService.js";

const generateOrderNumber = () =>
  `SS-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

// Works out every price for the current cart. Used by both the preview and placing an order.
const calculateCheckout = async (userId, couponCode) => {
  const { items, summary } = await getCart(userId);

  if (items.length === 0) throw new ApiError(400, "Your cart is empty");
  if (items.some((item) => !item.available)) {
    throw new ApiError(
      400,
      "Some items in your cart are unavailable. Remove them or change the quantity before checkout.",
    );
  }

  const itemsTotal = summary.total;

  let couponResult = null;
  if (couponCode)
    couponResult = await evaluateCoupon(userId, couponCode, itemsTotal);

  const couponDiscount = couponResult ? couponResult.discountAmount : 0;
  const afterCoupon = round2(itemsTotal - couponDiscount);
  const shippingFee = afterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return {
    items,
    coupon: couponResult ? couponResult.coupon : null,
    pricing: {
      subtotal: summary.subtotal,
      productDiscount: summary.discount,
      itemsTotal,
      couponDiscount,
      shippingFee,
      total: round2(afterCoupon + shippingFee),
    },
  };
};

export const previewCheckout = async (userId, couponCode) => {
  const { items, pricing, coupon } = await calculateCheckout(
    userId,
    couponCode,
  );

  return {
    items,
    pricing,
    coupon: coupon
      ? {
          code: coupon.code,
          description: coupon.description,
          discountAmount: pricing.couponDiscount,
        }
      : null,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};

export const placeOrder = async (
  userId,
  { addressId, paymentMethod = "cod", couponCode },
) => {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address)
    throw new ApiError(400, "Please choose a valid delivery address");

  const { items, pricing, coupon } = await calculateCheckout(
    userId,
    couponCode,
  );

  // Cash on delivery is confirmed at once. Online payment orders wait for the payment (Phase 10).
  const status = paymentMethod === "cod" ? "confirmed" : "pending";

  const orderData = {
    orderNumber: generateOrderNumber(),
    user: userId,
    items: items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      slug: item.product.slug,
      image: item.product.image ?? undefined,
      quantity: item.quantity,
      mrp: item.mrp,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
    },
    pricing,
    coupon: coupon
      ? { code: coupon.code, discountAmount: pricing.couponDiscount }
      : undefined,
    paymentMethod,
    status,
    statusHistory: [{ status, note: "Order placed" }],
  };

  // Everything below happens together, or not at all
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      for (const item of items) {
        const result = await Product.updateOne(
          {
            _id: item.product._id,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          { $inc: { stock: -item.quantity, soldCount: item.quantity } },
          { session },
        );
        if (result.modifiedCount === 0) {
          throw new ApiError(
            409,
            `"${item.product.name}" just went out of stock or has less stock than you asked for. Please review your cart.`,
          );
        }
      }

      if (coupon) {
        const updated = await Coupon.findOneAndUpdate(
          {
            _id: coupon._id,
            $or: [
              { usageLimit: null },
              { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
            ],
          },
          { $inc: { usedCount: 1 } },
          { session },
        );
        if (!updated)
          throw new ApiError(409, "This coupon has just been fully redeemed");
      }

      const [created] = await Order.create([orderData], { session });
      order = created;

      await Cart.updateOne(
        { user: userId },
        { $set: { items: [] } },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  return order;
};

export const listMyOrders = async (userId, query) => {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });
  const filter = { user: userId };

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return { orders, pagination: buildPagination(total, page, limit) };
};

export const getMyOrder = async (userId, orderId) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");
  return order;
};

// Cancels an order: puts the stock and the coupon use back, and records why.
// `filter` picks the order. For a customer it also holds their user id, so they can cancel only their own.
const cancelWithRestore = async (filter, { reason, note }) => {
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      order = await Order.findOne(filter).session(session);
      if (!order) throw new ApiError(404, "Order not found");

      if (order.status === "cancelled")
        throw new ApiError(400, "This order is already cancelled");
      if (!CANCELLABLE_STATUSES.includes(order.status)) {
        throw new ApiError(
          400,
          `This order is ${order.status} and can no longer be cancelled`,
        );
      }

      // Put the stock back
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity, soldCount: -item.quantity } },
          { session },
        );
      }
      // Give the coupon use back
      if (order.coupon?.code) {
        await Coupon.updateOne(
          { code: order.coupon.code },
          { $inc: { usedCount: -1 } },
          { session },
        );
      }

      order.status = "cancelled";
      order.cancelledAt = new Date();
      order.cancelReason = reason || undefined;
      order.statusHistory.push({ status: "cancelled", note });
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }

  return order;
};

export const cancelOrder = (userId, orderId, reason) =>
  cancelWithRestore(
    { _id: orderId, user: userId },
    {
      reason,
      note: reason
        ? `Cancelled by customer: ${reason}`
        : "Cancelled by customer",
    },
  );

export const adminCancelOrder = (orderId, reason) =>
  cancelWithRestore(
    { _id: orderId },
    {
      reason,
      note: reason ? `Cancelled by admin: ${reason}` : "Cancelled by admin",
    },
  );
