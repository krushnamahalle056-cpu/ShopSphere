import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Coupon from "../models/Coupon.js";

const DAY = 24 * 60 * 60 * 1000;
const nextYear = new Date(Date.now() + 365 * DAY);

const coupons = [
  {
    code: "WELCOME10",
    description: "10% off up to ₹300 on orders above ₹500",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscount: 300,
    perUserLimit: 1,
    expiresAt: nextYear,
  },
  {
    code: "FLAT200",
    description: "Flat ₹200 off on orders above ₹1500",
    discountType: "flat",
    discountValue: 200,
    minOrderAmount: 1500,
    perUserLimit: 5,
    expiresAt: nextYear,
  },
  {
    code: "FESTIVE15",
    description: "15% off up to ₹1000 on orders above ₹3000",
    discountType: "percentage",
    discountValue: 15,
    minOrderAmount: 3000,
    maxDiscount: 1000,
    perUserLimit: 5,
    expiresAt: nextYear,
  },
  {
    code: "LIMITED50",
    description: "Flat ₹50 off. Only the first customer can use it",
    discountType: "flat",
    discountValue: 50,
    usageLimit: 1,
    perUserLimit: 1,
    expiresAt: nextYear,
  },
  {
    code: "EXPIRED20",
    description: "An old offer, used to test expired coupons",
    discountType: "flat",
    discountValue: 20,
    expiresAt: new Date(Date.now() - DAY),
  },
];

const seedCoupons = async () => {
  await connectDB();

  let created = 0;
  for (const coupon of coupons) {
    // Only inserts if the code does not exist yet. Nothing is overwritten.
    const result = await Coupon.updateOne(
      { code: coupon.code },
      { $setOnInsert: coupon },
      { upsert: true },
    );
    if (result.upsertedCount) created += 1;
  }

  console.log(
    `Coupons created: ${created}, already existed: ${coupons.length - created}`,
  );
  await mongoose.disconnect();
};

seedCoupons().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
