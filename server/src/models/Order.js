import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
// A customer can cancel only until the order is shipped
export const CANCELLABLE_STATUSES = ["pending", "confirmed", "processing"];

// Which status an order can move to next (used by the admin)
export const STATUS_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

// Copy of the product at the time of the order. It never changes later.
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    slug: String,
    image: String,
    quantity: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false },
);

const addressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: "India" },
  },
  { _id: false },
);

const pricingSchema = new mongoose.Schema(
  {
    subtotal: { type: Number, required: true }, // total of MRP prices
    productDiscount: { type: Number, required: true }, // saved through product discounts
    itemsTotal: { type: Number, required: true }, // subtotal - productDiscount
    couponDiscount: { type: Number, default: 0 },
    shippingFee: { type: Number, required: true },
    total: { type: Number, required: true }, // what the customer pays
  },
  { _id: false },
);

const statusEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: String,
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [orderItemSchema],
      validate: [
        (items) => items.length > 0,
        "An order needs at least one item",
      ],
    },
    shippingAddress: { type: addressSnapshotSchema, required: true },
    pricing: { type: pricingSchema, required: true },
    coupon: { code: String, discountAmount: Number },
    paymentMethod: { type: String, enum: ["cod", "razorpay"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    statusHistory: [statusEntrySchema],
    cancelReason: String,
    cancelledAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

orderSchema.virtual("canCancel").get(function () {
  return CANCELLABLE_STATUSES.includes(this.status);
});

orderSchema.virtual("nextStatuses").get(function () {
  return STATUS_TRANSITIONS[this.status] ?? [];
});
orderSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    delete ret.id;
    return ret;
  },
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
