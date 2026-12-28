import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PackageSearch } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { fetchOrder, cancelOrder } from "../services/orderService.js";
import formatDate from "../utils/formatDate.js";
import OrderStatusBadge from "../components/order/OrderStatusBadge.jsx";
import OrderTimeline from "../components/order/OrderTimeline.jsx";
import OrderItems from "../components/order/OrderItems.jsx";
import PriceBreakdown from "../components/order/PriceBreakdown.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const OrderDetailPage = () => {
  const { id } = useParams();
  const { data, loading, error, status, reload } = useFetch(
    () => fetchOrder(id),
    [id],
  );
  const order = data?.data?.order;

  const [cancelling, setCancelling] = useState(false); // is the cancel form open?
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useDocumentTitle(order ? `Order ${order.orderNumber}` : "Order");

  if (loading) return <Spinner label="Loading your order" />;

  if (status === 404) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          icon={PackageSearch}
          title="Order not found"
          message="This order does not exist, or it belongs to another account."
          action={
            <Link
              to="/orders"
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Back to my orders
            </Link>
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  const handleCancel = async () => {
    setBusy(true);
    setCancelError("");
    try {
      await cancelOrder(order._id, reason.trim());
      toast.success("Order cancelled");
      setCancelling(false);
      setReason("");
      reload();
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const { shippingAddress: address, pricing } = order;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/orders"
        className="text-sm font-medium text-brand-600 hover:underline"
      >
        &larr; My orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Order {order.orderNumber}</h1>
          <p className="text-sm text-slate-500">
            Placed on {formatDate(order.createdAt, { withTime: true })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <section
        className="mt-6 rounded-xl border border-slate-200 bg-white p-5"
        aria-label="Order status"
      >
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
            Your order is waiting to be confirmed. We will update the status
            soon.
          </p>
        ) : (
          <OrderTimeline status={order.status} />
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section
            className="rounded-xl border border-slate-200 bg-white px-5"
            aria-label="Items"
          >
            <OrderItems items={order.items} />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Order updates</h2>
            <ol className="mt-3 space-y-3">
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
          </section>
        </div>

        <aside className="space-y-6 lg:self-start">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Delivery address</h2>
            <p className="mt-2 text-sm font-medium">{address.fullName}</p>
            <p className="text-sm text-slate-600">
              {address.street}, {address.city}, {address.state} -{" "}
              {address.pincode}
            </p>
            <p className="text-sm text-slate-500">Phone: {address.phone}</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-2 text-sm text-slate-600">
              {order.paymentMethod === "cod"
                ? "Cash on delivery"
                : "Online payment"}
              {" - "}
              {order.paymentStatus === "paid"
                ? "Paid"
                : order.paymentMethod === "cod" && order.status !== "cancelled"
                  ? "Pay on delivery"
                  : order.paymentStatus}
            </p>
            {order.coupon?.code && (
              <p className="mt-1 text-sm text-slate-500">
                Coupon used: {order.coupon.code}
              </p>
            )}
            <div className="mt-3 border-t border-slate-100 pt-2">
              <PriceBreakdown pricing={pricing} />
            </div>
          </section>

          {order.canCancel && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              {!cancelling ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setCancelling(true)}
                >
                  Cancel order
                </Button>
              ) : (
                <div className="space-y-3">
                  <h2 className="font-semibold">Cancel this order?</h2>
                  {cancelError && <Alert>{cancelError}</Alert>}
                  <div>
                    <label
                      htmlFor="cancel-reason"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Reason{" "}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="cancel-reason"
                      rows={3}
                      maxLength={200}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="danger"
                      loading={busy}
                      onClick={handleCancel}
                    >
                      Yes, cancel order
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setCancelling(false)}
                    >
                      Keep order
                    </Button>
                  </div>
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};

export default OrderDetailPage;
