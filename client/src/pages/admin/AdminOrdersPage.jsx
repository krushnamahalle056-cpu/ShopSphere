import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PackageOpen, Search } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import { fetchAdminOrders } from "../../services/adminService.js";
import cleanParams from "../../utils/cleanParams.js";
import formatPrice from "../../utils/formatPrice.js";
import formatDate from "../../utils/formatDate.js";
import OrderStatusBadge from "../../components/order/OrderStatusBadge.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import {
  tableWrap,
  table,
  thead,
  th,
  td,
} from "../../components/admin/tableStyles.js";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  ["", "All"],
  ["pending", "Pending"],
  ["confirmed", "Confirmed"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

const AdminOrdersPage = () => {
  useDocumentTitle("Admin: Orders");
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get("status") || "";
  const status = STATUS_TABS.some(([value]) => value === rawStatus)
    ? rawStatus
    : "";
  const search = searchParams.get("search") || "";
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined)
        next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete("page");
    setSearchParams(next);
  };

  const { data, loading, error, reload } = useFetch(
    () =>
      fetchAdminOrders(cleanParams({ status, search, page, limit: PAGE_SIZE })),
    [searchParams.toString()],
  );
  const orders = data?.data?.orders ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by status"
        >
          {STATUS_TABS.map(([value, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => updateParams({ status: value })}
              aria-pressed={status === value}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                status === value
                  ? "bg-brand-600 text-white"
                  : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} role="search" className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search order number"
            aria-label="Search by order number"
            className="w-64 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </form>
      </div>

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading orders" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && orders.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title="No orders found"
            message="Try a different status or search."
          />
        )}

        {!error && orders.length > 0 && (
          <>
            <div className={tableWrap}>
              <table className={table}>
                <thead className={thead}>
                  <tr>
                    <th scope="col" className={th}>
                      Order
                    </th>
                    <th scope="col" className={th}>
                      Date
                    </th>
                    <th scope="col" className={th}>
                      Customer
                    </th>
                    <th scope="col" className={th}>
                      Items
                    </th>
                    <th scope="col" className={th}>
                      Total
                    </th>
                    <th scope="col" className={th}>
                      Payment
                    </th>
                    <th scope="col" className={th}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className={td}>
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="font-semibold text-brand-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {formatDate(order.createdAt)}
                      </td>
                      <td className={td}>
                        <p className="font-medium">
                          {order.user?.name ?? "Deleted user"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.user?.email}
                        </p>
                      </td>
                      <td className={td}>
                        {order.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0,
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap font-medium`}>
                        {formatPrice(order.pricing.total, 2)}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {order.paymentMethod === "cod" ? "COD" : "Online"}
                        <span className="ml-1 text-xs capitalize text-slate-500">
                          ({order.paymentStatus})
                        </span>
                      </td>
                      <td className={td}>
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(newPage) =>
                  updateParams({ page: newPage }, { keepPage: true })
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;
