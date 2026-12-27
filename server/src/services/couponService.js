import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";
import { round2 } from "../utils/money.js";

// Checks all coupon rules and works out the discount. Throws a clear error if the coupon cannot be used.
export const evaluateCoupon = async (userId, rawCode, itemsTotal) => {
  const code = String(rawCode).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code });

  if (!coupon || !coupon.isActive)
    throw new ApiError(400, "Invalid coupon code");
  if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
    throw new ApiError(400, "This coupon has expired");
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "This coupon has been fully redeemed");
  }
  if (itemsTotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `A minimum order of ₹${coupon.minOrderAmount} is required for this coupon`,
    );
  }

  // Cancelled orders do not count as a use
  const timesUsed = await Order.countDocuments({
    user: userId,
    "coupon.code": code,
    status: { $ne: "cancelled" },
  });
  if (timesUsed >= coupon.perUserLimit) {
    throw new ApiError(400, "You have already used this coupon");
  }

  let discount =
    coupon.discountType === "percentage"
      ? (itemsTotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.discountType === "percentage" && coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  // A coupon can never make the items cost less than zero
  return { coupon, discountAmount: round2(Math.min(discount, itemsTotal)) };
};
