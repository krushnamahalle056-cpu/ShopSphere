import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Coupon code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [
        /^[A-Z0-9_-]{3,20}$/,
        "Code must be 3 to 20 letters, numbers, - or _",
      ],
    },
    description: { type: String, trim: true, maxlength: 200 },
    discountType: {
      type: String,
      enum: {
        values: ["percentage", "flat"],
        message: "discountType must be percentage or flat",
      },
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: [0.01, "Discount must be more than 0"],
      validate: {
        validator: function (value) {
          return this.discountType !== "percentage" || value <= 90;
        },
        message: "A percentage discount cannot be more than 90",
      },
    },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null, min: 0 }, // upper limit for percentage coupons
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 }, // total uses allowed, null = unlimited
    usedCount: { type: Number, default: 0, min: 0 },
    perUserLimit: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Coupon = mongoose.model("Coupon", couponSchema);

export default Coupon;
