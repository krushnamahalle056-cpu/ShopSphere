import { useState } from "react";
import { Link } from "react-router-dom";
import { PackageOpen } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { fetchOrders } from "../services/orderService.js";
import formatPrice from "../utils/formatPrice.js";
import formatDate from "../utils/formatDate.js";
import OrderStatusBadge from "../components/order/OrderStatusBadge.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const PAGE_SIZE = 10;

const OrdersPage = () => {
  useDocumentTitle("My orders");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(
    () => fetchOrders({ page, limit: PAGE_SIZE }),
    [page],
  );

  const orders = data?.data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">My orders</h1>

      <div className="mt-6" aria-busy={loading}>
        {loading && <Spinner label="Loading your orders" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && orders.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title="No orders yet"
            message="When you place an order, it will show up here."
            action={
              <Link
                to="/products"
                className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Start shopping
              </Link>
            }
          />
        )}

        {!loading && !error && orders.length > 0 && (
          <>
            <ul className="space-y-4">
              {orders.map((order) => {
                const itemCount = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0,
                );
                const extra = order.items.length - 4;

                return (
                  <li
                    key={order._id}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-slate-500">
                          Order{" "}
                          <span className="font-semibold text-slate-900">
                            {order.orderNumber}
                          </span>
                        </p>
                        <p className="text-xs text-slate-400">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {order.items.slice(0, 4).map((item) => (
                        <div
                          key={item.product}
                          className="h-14 w-14 overflow-hidden rounded-lg bg-slate-100"
                        >
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                      {extra > 0 && (
                        <span className="text-sm text-slate-500">
                          +{extra} more
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-slate-600">
                        {itemCount} item{itemCount > 1 ? "s" : ""} - Total{" "}
                        <span className="font-bold text-slate-900">
                          {formatPrice(order.pricing.total, 2)}
                        </span>
                      </p>
                      <Link
                        to={`/orders/${order._id}`}
                        className="text-sm font-semibold text-brand-600 hover:underline"
                      >
                        View details
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>

            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
