import Order, { ORDER_STATUSES, STATUS_TRANSITIONS } from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Review from "../models/Review.js";
import ApiError from "../utils/ApiError.js";
import pick from "../utils/pick.js";
import escapeRegex from "../utils/escapeRegex.js";
import { round2 } from "../utils/money.js";
import { parsePagination, buildPagination } from "../utils/pagination.js";
import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";
import { adminCancelOrder } from "./orderService.js";

const hasText = (value) => typeof value === "string" && value.trim() !== "";
const searchRegex = (text) => new RegExp(escapeRegex(text.trim()), "i");

/* ---------- Orders ---------- */

export const listOrders = async (query) => {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });

  const filter = {};
  if (
    typeof query.status === "string" &&
    ORDER_STATUSES.includes(query.status)
  ) {
    filter.status = query.status;
  }
  if (hasText(query.search)) filter.orderNumber = searchRegex(query.search);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return { orders, pagination: buildPagination(total, page, limit) };
};

export const getOrder = async (orderId) => {
  const order = await Order.findById(orderId).populate(
    "user",
    "name email phone",
  );
  if (!order) throw new ApiError(404, "Order not found");
  return order;
};

export const updateOrderStatus = async (orderId, newStatus, note) => {
  // Cancelling also puts the stock and the coupon use back
  if (newStatus === "cancelled") return adminCancelOrder(orderId, note);

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  const allowed = STATUS_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(newStatus)) {
    throw new ApiError(
      400,
      `An order that is ${order.status} cannot be changed to ${newStatus}`,
    );
  }

  order.status = newStatus;
  if (newStatus === "delivered") {
    order.deliveredAt = new Date();
    // The cash is collected when a cash on delivery order is delivered
    if (order.paymentMethod === "cod") order.paymentStatus = "paid";
  }
  order.statusHistory.push({
    status: newStatus,
    note: note || `Status changed to ${newStatus}`,
  });
  await order.save();

  return order;
};

/* ---------- Customers ---------- */

export const listCustomers = async (query) => {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });

  const match = { role: "customer" };
  if (hasText(query.search)) {
    const regex = searchRegex(query.search);
    match.$or = [{ name: regex }, { email: regex }];
  }

  const [result] = await User.aggregate([
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $facet: {
        rows: [
          { $skip: skip },
          { $limit: limit },
          {
            // For each customer: how many orders (not cancelled) and how much they spent
            $lookup: {
              from: "orders",
              localField: "_id",
              foreignField: "user",
              pipeline: [
                { $match: { status: { $ne: "cancelled" } } },
                {
                  $group: {
                    _id: null,
                    count: { $sum: 1 },
                    spent: { $sum: "$pricing.total" },
                  },
                },
              ],
              as: "stats",
            },
          },
          {
            $project: {
              name: 1,
              email: 1,
              phone: 1,
              isActive: 1,
              createdAt: 1,
              ordersCount: { $ifNull: [{ $first: "$stats.count" }, 0] },
              totalSpent: { $ifNull: [{ $first: "$stats.spent" }, 0] },
            },
          },
        ],
        total: [{ $count: "count" }],
      },
    },
  ]);

  const total = result.total[0]?.count ?? 0;
  const customers = result.rows.map((row) => ({
    ...row,
    totalSpent: round2(row.totalSpent),
  }));

  return { customers, pagination: buildPagination(total, page, limit) };
};

export const setCustomerStatus = async (customerId, isActive) => {
  // Only customers can be blocked here, never admins
  const customer = await User.findOne({ _id: customerId, role: "customer" });
  if (!customer) throw new ApiError(404, "Customer not found");

  customer.isActive = isActive;
  await customer.save();
  return customer;
};

/* ---------- Products and categories (lists for the admin screens) ---------- */

export const listProducts = async (query) => {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });

  const filter = {};
  if (hasText(query.search)) {
    const regex = searchRegex(query.search);
    filter.$or = [{ name: regex }, { brand: regex }];
  }
  if (query.status === "active") filter.isActive = true;
  if (query.status === "inactive") filter.isActive = false;
  if (typeof query.category === "string" && query.category)
    filter.category = query.category;
  if (query.stock === "out") filter.stock = 0;
  if (query.stock === "low")
    filter.stock = { $gt: 0, $lte: LOW_STOCK_THRESHOLD };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select("-description")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { products, pagination: buildPagination(total, page, limit) };
};

// Works for hidden products too, so the admin can edit them
export const getProduct = async (productId) => {
  const product = await Product.findById(productId).populate(
    "category",
    "name slug",
  );
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

export const listCategories = async () => {
  const [categories, counts] = await Promise.all([
    Category.find().populate("parent", "name slug").sort("name"),
    Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(counts.map((row) => [String(row._id), row.count]));
  return categories.map((category) => ({
    ...category.toJSON(),
    productCount: countMap.get(String(category._id)) ?? 0,
  }));
};

/* ---------- Coupons ---------- */

const COUPON_FIELDS = [
  "description",
  "discountType",
  "discountValue",
  "minOrderAmount",
  "maxDiscount",
  "expiresAt",
  "usageLimit",
  "perUserLimit",
  "isActive",
];

export const listCoupons = () => Coupon.find().sort({ createdAt: -1 });

export const createCoupon = async (body) => {
  try {
    return await Coupon.create(pick(body, ["code", ...COUPON_FIELDS]));
  } catch (error) {
    if (error.code === 11000)
      throw new ApiError(409, "A coupon with this code already exists");
    throw error;
  }
};

export const updateCoupon = async (couponId, body) => {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) throw new ApiError(404, "Coupon not found");

  coupon.set(pick(body, COUPON_FIELDS)); // the code itself cannot be changed
  if (coupon.discountType === "percentage" && coupon.discountValue > 90) {
    throw new ApiError(400, "A percentage discount cannot be more than 90");
  }

  await coupon.save();
  return coupon;
};

export const deleteCoupon = async (couponId) => {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) throw new ApiError(404, "Coupon not found");

  if (coupon.usedCount > 0) {
    throw new ApiError(
      400,
      "This coupon has been used. Deactivate it instead of deleting it.",
    );
  }
  await coupon.deleteOne();
};

/* ---------- Reviews ---------- */

export const listReviews = async (query) => {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });

  const filter = {};
  if (query.rating) filter.rating = Number(query.rating);

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("user", "name email")
      .populate("product", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  return { reviews, pagination: buildPagination(total, page, limit) };
};
