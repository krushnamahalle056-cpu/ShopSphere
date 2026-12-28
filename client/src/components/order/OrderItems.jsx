import { Link } from "react-router-dom";
import formatPrice from "../../utils/formatPrice.js";

const OrderItems = ({ items }) => (
  <ul className="divide-y divide-slate-100">
    {items.map((item) => (
      <li key={item.product} className="flex gap-4 py-4">
        <Link
          to={`/products/${item.slug}`}
          className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100"
        >
          {item.image && (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={`/products/${item.slug}`}
            className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-brand-600"
          >
            {item.name}
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            {item.quantity} x {formatPrice(item.unitPrice, 2)}
          </p>
        </div>
        <p className="shrink-0 text-sm font-bold">
          {formatPrice(item.lineTotal, 2)}
        </p>
      </li>
    ))}
  </ul>
);

export default OrderItems;
