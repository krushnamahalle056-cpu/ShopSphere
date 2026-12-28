import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { fetchOrder } from "../services/orderService.js";
import formatPrice from "../utils/formatPrice.js";
import OrderItems from "../components/order/OrderItems.jsx";
import PriceBreakdown from "../components/order/PriceBreakdown.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";

const OrderConfirmationPage = () => {
  useDocumentTitle("Order placed");
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => fetchOrder(id), [id]);
  const order = data?.data?.order;

  if (loading) return <Spinner label="Loading your order" />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  const { shippingAddress: address, pricing } = order;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <CheckCircle2 className="h-14 w-14 text-green-600" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-bold">
          Thank you, your order is placed!
        </h1>
        <p className="mt-1 text-slate-600">
          Order number{" "}
          <span className="font-semibold text-slate-900">
            {order.orderNumber}
          </span>
        </p>
        {order.paymentMethod === "cod" && (
          <p className="mt-1 text-sm text-slate-500">
            Please keep {formatPrice(pricing.total, 2)} ready to pay on
            delivery.
          </p>
        )}
      </div>

      <div className="mt-8 space-y-6">
        <section
          className="rounded-xl border border-slate-200 bg-white px-5"
          aria-label="Items"
        >
          <OrderItems items={order.items} />
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Delivering to</h2>
            <p className="mt-2 text-sm font-medium">{address.fullName}</p>
            <p className="text-sm text-slate-600">
              {address.street}, {address.city}, {address.state} -{" "}
              {address.pincode}
            </p>
            <p className="text-sm text-slate-500">Phone: {address.phone}</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-2 text-sm text-slate-600">Cash on delivery</p>
            <div className="mt-3 border-t border-slate-100 pt-2">
              <PriceBreakdown pricing={pricing} />
            </div>
          </section>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to={`/orders/${order._id}`}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          View order
        </Link>
        <Link
          to="/products"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
