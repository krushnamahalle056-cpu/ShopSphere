import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Banknote, Tag } from "lucide-react";
import useCart from "../hooks/useCart.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { previewOrder, placeOrder } from "../services/orderService.js";
import formatPrice from "../utils/formatPrice.js";
import AddressSelector from "../components/checkout/AddressSelector.jsx";
import PriceBreakdown from "../components/order/PriceBreakdown.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";

const Section = ({ id, title, children }) => (
  <section
    aria-labelledby={id}
    className="rounded-xl border border-slate-200 bg-white p-5"
  >
    <h2 id={id} className="mb-4 text-lg font-semibold">
      {title}
    </h2>
    {children}
  </section>
);

const CheckoutPage = () => {
  useDocumentTitle("Checkout");
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");

  // Asks the server for the prices. The preview only changes if the request works.
  const loadPreview = useCallback(async (couponCode) => {
    const res = await previewOrder(couponCode);
    setPreview(res.data);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPreview("")
      .catch((err) => {
        if (!cancelled) setPreviewError(err.message);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadPreview]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) {
      setCouponError("Enter a coupon code");
      return;
    }

    setCouponBusy(true);
    setCouponError("");
    try {
      await loadPreview(code);
      setAppliedCoupon(code.toUpperCase());
      setCouponInput("");
      toast.success("Coupon applied");
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setCouponBusy(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponBusy(true);
    setCouponError("");
    try {
      await loadPreview("");
      setAppliedCoupon("");
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setCouponBusy(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setOrderError("Please select a delivery address");
      return;
    }

    setPlacing(true);
    setOrderError("");
    try {
      const res = await placeOrder({
        addressId: selectedAddressId,
        paymentMethod: "cod",
        couponCode: appliedCoupon || undefined,
      });
      await refreshCart(); // the server emptied the cart, so the Navbar badge should go to 0
      navigate(`/order-confirmation/${res.data.order._id}`, { replace: true });
    } catch (err) {
      setOrderError(err.message);
      // Prices or stock may have changed. Reload the summary so the page shows the truth.
      try {
        await loadPreview(appliedCoupon);
      } catch {
        setAppliedCoupon("");
        try {
          await loadPreview("");
        } catch (previewErr) {
          setPreviewError(previewErr.message);
        }
      }
      setPlacing(false);
    }
  };

  if (previewLoading) return <Spinner label="Preparing your checkout" />;

  if (previewError) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
        <ErrorState message={previewError} />
        <p className="text-center">
          <Link
            to="/cart"
            className="font-semibold text-brand-600 hover:underline"
          >
            Back to cart
          </Link>
        </p>
      </div>
    );
  }

  const { items, pricing, coupon, freeShippingThreshold } = preview;
  const amountForFreeDelivery = Math.max(
    0,
    Math.round(
      (freeShippingThreshold - (pricing.itemsTotal - pricing.couponDiscount)) *
        100,
    ) / 100,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section id="address-heading" title="1. Delivery address">
            <AddressSelector
              selectedId={selectedAddressId}
              onSelect={setSelectedAddressId}
            />
          </Section>

          <Section id="payment-heading" title="2. Payment method">
            <div className="flex items-start gap-3 rounded-xl border border-brand-600 bg-brand-50/40 p-4">
              <Banknote
                className="mt-0.5 h-5 w-5 text-brand-600"
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-semibold text-slate-900">Cash on delivery</p>
                <p className="text-slate-600">
                  Pay in cash when your order arrives.
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Online payment options will be added soon.
            </p>
          </Section>

          <Section id="coupon-heading" title="3. Coupon">
            {coupon ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-start gap-3 text-sm">
                  <Tag
                    className="mt-0.5 h-5 w-5 text-green-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-green-800">
                      {coupon.code} applied
                    </p>
                    <p className="text-green-700">
                      You saved {formatPrice(coupon.discountAmount, 2)}
                      {coupon.description ? `. ${coupon.description}` : ""}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveCoupon}
                  loading={couponBusy}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleApplyCoupon}
                noValidate
                className="flex items-start gap-3"
              >
                <Input
                  label="Coupon code"
                  name="coupon"
                  className="flex-1"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponError("");
                  }}
                  error={couponError}
                  autoComplete="off"
                />
                <Button
                  type="submit"
                  variant="outline"
                  loading={couponBusy}
                  className="mt-7"
                >
                  Apply
                </Button>
              </form>
            )}
          </Section>
        </div>

        <aside className="lg:self-start" aria-labelledby="summary-heading">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="summary-heading" className="text-lg font-semibold">
              Order summary
            </h2>

            <ul className="mt-3 divide-y divide-slate-100">
              {items.map((item) => (
                <li
                  key={item.product._id}
                  className="flex items-center gap-3 py-3 text-sm"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {item.product.image && (
                      <img
                        src={item.product.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <p className="line-clamp-2 min-w-0 flex-1 text-slate-700">
                    {item.product.name}{" "}
                    <span className="text-slate-400">x {item.quantity}</span>
                  </p>
                  <p className="shrink-0 font-medium">
                    {formatPrice(item.lineTotal, 2)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-2 border-t border-slate-200 pt-2">
              <PriceBreakdown pricing={pricing} />
            </div>

            {pricing.shippingFee > 0 && (
              <p className="mt-2 text-xs text-slate-500">
                Add items worth {formatPrice(amountForFreeDelivery, 2)} more for
                free delivery.
              </p>
            )}

            {orderError && (
              <div className="mt-4">
                <Alert>{orderError}</Alert>
              </div>
            )}

            <Button
              size="lg"
              className="mt-4 w-full"
              loading={placing}
              onClick={handlePlaceOrder}
              disabled={!selectedAddressId}
            >
              Place order - {formatPrice(pricing.total, 2)}
            </Button>
            {!selectedAddressId && (
              <p className="mt-2 text-center text-xs text-slate-500">
                Select a delivery address to continue.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
