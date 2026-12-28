import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import useCart from "../hooks/useCart.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import formatPrice from "../utils/formatPrice.js";
import CartItem from "../components/cart/CartItem.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Alert from "../components/ui/Alert.jsx";
import Button from "../components/ui/Button.jsx";

const SummaryRow = ({ label, value, className = "" }) => (
  <div className={`flex justify-between py-2 text-sm ${className}`}>
    <dt>{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

const CartPage = () => {
  useDocumentTitle("Your cart");
  const { cart, loading, error, refreshCart, updateQuantity, removeItem } =
    useCart();
  const { items, summary } = cart;

  if (loading) return <Spinner label="Loading your cart" />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState message={error} onRetry={refreshCart} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          message="Looks like you have not added anything yet."
          action={
            <Link
              to="/products"
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse products
            </Link>
          }
        />
      </div>
    );
  }

  const hasUnavailable = items.some((item) => !item.available);
  const payableCount = items
    .filter((item) => item.available)
    .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">
        Your cart{" "}
        <span className="text-base font-normal text-slate-500">
          ({summary.itemCount} item{summary.itemCount > 1 ? "s" : ""})
        </span>
      </h1>

      {hasUnavailable && (
        <div className="mt-4">
          <Alert>
            Some items in your cart are unavailable. They are not included in
            the total. Change the quantity or remove them.
          </Alert>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5 lg:col-span-2">
          {items.map((item) => (
            <CartItem
              key={item.product._id}
              item={item}
              onQuantityChange={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </ul>

        <aside className="lg:self-start" aria-labelledby="summary-heading">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="summary-heading" className="text-lg font-semibold">
              Order summary
            </h2>

            <dl className="mt-3 divide-y divide-slate-100">
              <SummaryRow
                label={`Price (${payableCount} item${payableCount !== 1 ? "s" : ""})`}
                value={formatPrice(summary.subtotal, 2)}
              />
              <SummaryRow
                label="Discount"
                value={`- ${formatPrice(summary.discount, 2)}`}
                className="text-green-700"
              />
              <SummaryRow
                label="Total"
                value={formatPrice(summary.total, 2)}
                className="text-base font-bold"
              />
            </dl>

            {summary.discount > 0 && (
              <p className="mt-3 text-sm font-medium text-green-700">
                You will save {formatPrice(summary.discount, 2)} on this order.
              </p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              Delivery charges and coupons are applied at checkout.
            </p>
          </div>

          {hasUnavailable ? (
            <>
              <Button size="lg" className="mt-4 w-full" disabled>
                Proceed to checkout
              </Button>
              <p className="mt-2 text-center text-xs text-red-600">
                Remove or fix the unavailable items to continue.
              </p>
            </>
          ) : (
            <Link
              to="/checkout"
              className="mt-4 block rounded-lg bg-brand-600 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Proceed to checkout
            </Link>
          )}

          <Link
            to="/products"
            className="mt-4 block text-center text-sm font-semibold text-brand-600 hover:underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
