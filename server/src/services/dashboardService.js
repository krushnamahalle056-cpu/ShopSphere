import Order, { ORDER_STATUSES } from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { round2 } from "../utils/money.js";
import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";

const IST = "Asia/Kolkata";
const DAY = 24 * 60 * 60 * 1000;

// "2026-12-28" for a date, in India time
const dayKey = (date) => date.toLocaleDateString("en-CA", { timeZone: IST });

export const getDashboardStats = async (days = 7) => {
  // The last `days` calendar days, oldest first
  const dayKeys = Array.from({ length: days }, (_, i) =>
    dayKey(new Date(Date.now() - (days - 1 - i) * DAY)),
  );
  const since = new Date(`${dayKeys[0]}T00:00:00+05:30`);
  const notCancelled = { status: { $ne: "cancelled" } };

  const [
    totalOrders,
    totalCustomers,
    totalProducts,
    lowStockCount,
    revenueRows,
    statusRows,
    dailyRows,
    topProducts,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({
      isActive: true,
      stock: { $lte: LOW_STOCK_THRESHOLD },
    }),
    Order.aggregate([
      { $match: notCancelled },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$pricing.total" },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { ...notCancelled, createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: IST,
            },
          },
          revenue: { $sum: "$pricing.total" },
          orders: { $sum: 1 },
        },
      },
    ]),
    Product.find({ isActive: true })
      .sort({ soldCount: -1 })
      .limit(5)
      .select("name slug images soldCount finalPrice"),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email")
      .select("orderNumber status pricing createdAt user"),
  ]);

  const revenue = revenueRows[0]?.revenue ?? 0;
  const paidOrders = revenueRows[0]?.orders ?? 0;

  const ordersByStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0]),
  );
  statusRows.forEach((row) => {
    ordersByStatus[row._id] = row.count;
  });

  // Days with no orders are filled with zero, so the chart has no gaps
  const dailyMap = new Map(dailyRows.map((row) => [row._id, row]));
  const salesByDay = dayKeys.map((date) => ({
    date,
    revenue: round2(dailyMap.get(date)?.revenue ?? 0),
    orders: dailyMap.get(date)?.orders ?? 0,
  }));

  return {
    totals: {
      orders: totalOrders,
      customers: totalCustomers,
      products: totalProducts,
      revenue: round2(revenue),
      averageOrderValue: paidOrders ? round2(revenue / paidOrders) : 0,
    },
    lowStockCount,
    ordersByStatus,
    salesByDay,
    topProducts,
    recentOrders,
  };
};
