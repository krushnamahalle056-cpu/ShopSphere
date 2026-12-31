import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PackageSearch } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminOrder,
  updateAdminOrderStatus,
} from "../../services/adminService.js";
import formatDate from "../../utils/formatDate.js";
import OrderStatusBadge from "../../components/order/OrderStatusBadge.jsx";
import OrderTimeline from "../../components/order/OrderTimeline.jsx";
import OrderItems from "../../components/order/OrderItems.jsx";
import PriceBreakdown from "../../components/order/PriceBreakdown.jsx";
import Button from "../../components/ui/Button.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";

const ACTION_LABELS = {
  confirmed: "Confirm order",
  processing: "Start processing",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
};

const Panel = ({ title, children }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-5">
    <h2 className="font-semibold">{title}</h2>
    <div className="mt-3">{children}</div>
  </section>
);

const AdminOrderDetailPage = () => {
  const { id } = useParams();
  const { data, loading, error, status, reload } = useFetch(
    () => fetchAdminOrder(id),
    [id],
  );
  const order = data?.data?.order;

  const [note, setNote] = useState("");
  const [busyStatus, setBusyStatus] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useDocumentTitle(order ? `Admin: ${order.orderNumber}` : "Admin: Order");

  if (loading && !order) return <Spinner label="Loading the order" />;

  if (status === 404) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Order not found"
        action={
          <Link
            to="/admin/orders"
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to orders
          </Link>
        }
      />
    );
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const handleUpdate = async (newStatus) => {
    setBusyStatus(newStatus);
    try {
      await updateAdminOrderStatus(order._id, newStatus, note.trim());
      toast.success(
        newStatus === "cancelled" ? "Order cancelled" : "Order status updated",
      );
      setNote("");
      setConfirmCancel(false);
      reload(); // load the order again with its new status
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyStatus(null);
    }
  };

  const { shippingAddress: address, pricing } = order;
  const forwardStatuses = order.nextStatuses.filter(
    (next) => next !== "cancelled",
  );
  const canCancel = order.nextStatuses.includes("cancelled");

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/orders"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          &larr; All orders
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Order {order.orderNumber}</h1>
            <p className="text-sm text-slate-500">
              Placed on {formatDate(order.createdAt, { withTime: true })}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        {order.status === "cancelled" ? (
          <Alert>
            This order was cancelled
            {order.cancelledAt
              ? ` on ${formatDate(order.cancelledAt, { withTime: true })}`
              : ""}
            .{order.cancelReason ? ` Reason: ${order.cancelReason}` : ""}
          </Alert>
        ) : order.status === "pending" ? (
          <p className="text-sm text-slate-600">
            This order is waiting to be confirmed.
          </p>
        ) : (
          <OrderTimeline status={order.status} />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section
            className="rounded-xl border border-slate-200 bg-white px-5"
            aria-label="Items"
          >
            <OrderItems items={order.items} />
          </section>

          <Panel title="Update status">
            {order.nextStatuses.length === 0 ? (
              <p className="text-sm text-slate-600">
                This order is {order.status}. No further changes are possible.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="status-note"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Note{" "}
                    <span className="font-normal text-slate-400">
                      (optional, the customer can see it)
                    </span>
                  </label>
                  <textarea
                    id="status-note"
                    rows={2}
                    maxLength={200}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {forwardStatuses.map((next) => (
                    <Button
                      key={next}
                      loading={busyStatus === next}
                      disabled={busyStatus !== null}
                      onClick={() => handleUpdate(next)}
                    >
                      {ACTION_LABELS[next] ?? next}
                    </Button>
                  ))}

                  {canCancel &&
                    (confirmCancel ? (
                      <span className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-slate-600">
                          Cancel this order? The stock will be put back.
                        </span>
                        <Button
                          variant="danger"
                          loading={busyStatus === "cancelled"}
                          disabled={busyStatus !== null}
                          onClick={() => handleUpdate("cancelled")}
                        >
                          Yes, cancel order
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={busyStatus !== null}
                          onClick={() => setConfirmCancel(false)}
                        >
                          Keep order
                        </Button>
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        disabled={busyStatus !== null}
                        onClick={() => setConfirmCancel(true)}
                      >
                        Cancel order
                      </Button>
                    ))}
                </div>
              </div>
            )}
          </Panel>

          <Panel title="Order updates">
            <ol className="space-y-3">
              {[...order.statusHistory].reverse().map((entry) => (
                <li
                  key={`${entry.status}-${entry.at}`}
                  className="flex items-start gap-3 text-sm"
                >
                  <OrderStatusBadge status={entry.status} />
                  <div>
                    <p className="text-slate-600">
                      {entry.note || "Status updated"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(entry.at, { withTime: true })}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="space-y-6 lg:self-start">
          <Panel title="Customer">
            <p className="text-sm font-medium">
              {order.user?.name ?? "Deleted user"}
            </p>
            <p className="text-sm text-slate-600">{order.user?.email}</p>
            {order.user?.phone && (
              <p className="text-sm text-slate-500">{order.user.phone}</p>
            )}
          </Panel>

          <Panel title="Delivery address">
            <p className="text-sm font-medium">{address.fullName}</p>
            <p className="text-sm text-slate-600">
              {address.street}, {address.city}, {address.state} -{" "}
              {address.pincode}
            </p>
            <p className="text-sm text-slate-500">Phone: {address.phone}</p>
          </Panel>

          <Panel title="Payment">
            <p className="text-sm text-slate-600">
              {order.paymentMethod === "cod"
                ? "Cash on delivery"
                : "Online payment"}{" "}
              ({order.paymentStatus})
            </p>
            {order.coupon?.code && (
              <p className="mt-1 text-sm text-slate-500">
                Coupon used: {order.coupon.code}
              </p>
            )}
            <div className="mt-3 border-t border-slate-100 pt-2">
              <PriceBreakdown pricing={pricing} />
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
};

export default AdminOrderDetailPage;
