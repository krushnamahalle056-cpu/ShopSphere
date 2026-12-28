import formatPrice from "../../utils/formatPrice.js";

const Row = ({ label, value, className = "" }) => (
  <div className={`flex justify-between py-2 text-sm ${className}`}>
    <dt>{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

// Works with the `pricing` object from the checkout preview and from a saved order
const PriceBreakdown = ({ pricing }) => (
  <dl className="divide-y divide-slate-100">
    <Row label="Price" value={formatPrice(pricing.subtotal, 2)} />
    {pricing.productDiscount > 0 && (
      <Row
        label="Discount"
        value={`- ${formatPrice(pricing.productDiscount, 2)}`}
        className="text-green-700"
      />
    )}
    {pricing.couponDiscount > 0 && (
      <Row
        label="Coupon discount"
        value={`- ${formatPrice(pricing.couponDiscount, 2)}`}
        className="text-green-700"
      />
    )}
    <Row
      label="Delivery"
      value={
        pricing.shippingFee === 0 ? "Free" : formatPrice(pricing.shippingFee, 2)
      }
      className={pricing.shippingFee === 0 ? "text-green-700" : ""}
    />
    <Row
      label="Total"
      value={formatPrice(pricing.total, 2)}
      className="text-base font-bold"
    />
  </dl>
);

export default PriceBreakdown;
