import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IndianRupee,
  Package,
  ShoppingBag,
  TriangleAlert,
  Users,
} from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import { fetchDashboard } from "../../services/adminService.js";
import formatPrice from "../../utils/formatPrice.js";
import formatDate from "../../utils/formatDate.js";
import StatCard from "../../components/admin/StatCard.jsx";
import SalesChart from "../../components/admin/SalesChart.jsx";
import OrderStatusBadge from "../../components/order/OrderStatusBadge.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import {
  tableWrap,
  table,
  thead,
  th,
  td,
} from "../../components/admin/tableStyles.js";

const STATUS_ORDER = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const Card = ({ title, children, className = "" }) => (
  <section
    className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}
  >
    <h2 className="font-semibold">{title}</h2>
    <div className="mt-4">{children}</div>
  </section>
);

const AdminDashboardPage = () => {
  useDocumentTitle("Admin: Dashboard");
  const [days, setDays] = useState(7);
  const { data, loading, error, reload } = useFetch(
    () => fetchDashboard(days),
    [days],
  );
  const stats = data?.data;

  if (loading && !stats) return <Spinner label="Loading the dashboard" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const {
    totals,
    lowStockCount,
    ordersByStatus,
    salesByDay,
    topProducts,
    recentOrders,
  } = stats;

  return (
    <div className="space-y-6" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <div
          className="inline-flex rounded-lg border border-slate-300 bg-white p-1"
          role="group"
          aria-label="Period"
        >
          {[7, 30].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setDays(value)}
              aria-pressed={days === value}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                days === value
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Last {value} days
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total sales"
          value={formatPrice(totals.revenue)}
          icon={IndianRupee}
          hint="All orders except cancelled"
        />
        <StatCard
          label="Orders"
          value={totals.orders}
          icon={Package}
          hint={`Average order ${formatPrice(totals.averageOrderValue)}`}
        />
        <StatCard label="Customers" value={totals.customers} icon={Users} />
        <StatCard
          label="Active products"
          value={totals.products}
          icon={ShoppingBag}
          hint={
            lowStockCount > 0
              ? `${lowStockCount} with low or no stock`
              : "Stock levels look good"
          }
        />
      </div>

      {lowStockCount > 0 && (
        <p className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {lowStockCount} product{lowStockCount > 1 ? "s are" : " is"} running
          low on stock.
          <Link
            to="/admin/inventory?stock=low"
            className="ml-auto font-semibold underline"
          >
            Review stock
          </Link>
        </p>
      )}

      <Card title={`Sales, last ${days} days`}>
        <SalesChart data={salesByDay} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Orders by status">
          <ul className="divide-y divide-slate-100">
            {STATUS_ORDER.map((status) => (
              <li
                key={status}
                className="flex items-center justify-between py-2.5"
              >
                <Link
                  to={`/admin/orders?status=${status}`}
                  className="hover:opacity-80"
                >
                  <OrderStatusBadge status={status} />
                </Link>
                <span className="text-sm font-semibold">
                  {ordersByStatus[status] ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Top selling products">
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500">No products yet.</p>
          ) : (
            <ol className="divide-y divide-slate-100">
              {topProducts.map((product) => (
                <li
                  key={product._id}
                  className="flex items-center gap-3 py-2.5"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {product.images?.[0]?.url && (
                      <img
                        src={product.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm font-medium">
                    {product.name}
                  </p>
                  <p className="shrink-0 text-sm text-slate-500">
                    {product.soldCount} sold
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <section aria-labelledby="recent-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-heading" className="font-semibold">
            Recent orders
          </h2>
          <Link
            to="/admin/orders"
            className="text-sm font-semibold text-brand-600 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className={tableWrap}>
          <table className={table}>
            <thead className={thead}>
              <tr>
                <th scope="col" className={th}>
                  Order
                </th>
                <th scope="col" className={th}>
                  Customer
                </th>
                <th scope="col" className={th}>
                  Date
                </th>
                <th scope="col" className={th}>
                  Total
                </th>
                <th scope="col" className={th}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No orders yet.
                  </td>
                </tr>
              )}
              {recentOrders.map((order) => (
                <tr key={order._id}>
                  <td className={td}>
                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="font-semibold text-brand-600 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className={td}>{order.user?.name ?? "Deleted user"}</td>
                  <td className={td}>{formatDate(order.createdAt)}</td>
                  <td className={`${td} font-medium`}>
                    {formatPrice(order.pricing.total, 2)}
                  </td>
                  <td className={td}>
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
