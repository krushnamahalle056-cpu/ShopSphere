import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import QuantitySelector from "../ui/QuantitySelector.jsx";
import Button from "../ui/Button.jsx";
import formatPrice from "../../utils/formatPrice.js";

const CartItem = ({ item, onQuantityChange, onRemove }) => {
  const [busy, setBusy] = useState(false);
  const {
    product,
    quantity,
    unitPrice,
    mrp,
    lineTotal,
    available,
    maxQuantity,
    issue,
  } = item;

  // Runs a cart action, disables the row meanwhile, and shows an error message if it fails
  const run = async (action, successMessage) => {
    setBusy(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={`flex gap-4 py-5 ${available ? "" : "opacity-80"}`}>
      <Link
        to={`/products/${product.slug}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-28 sm:w-28"
      >
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-between gap-4">
          <div className="min-w-0">
            {product.brand && (
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {product.brand}
              </p>
            )}
            <Link
              to={`/products/${product.slug}`}
              className="line-clamp-2 font-semibold text-slate-900 hover:text-brand-600"
            >
              {product.name}
            </Link>
          </div>
          <p className="shrink-0 text-right font-bold">
            {formatPrice(lineTotal, 2)}
          </p>
        </div>

        <p className="text-sm text-slate-500">
          {formatPrice(unitPrice, 2)} each
          {mrp > unitPrice && (
            <span className="ml-2 text-slate-400 line-through">
              {formatPrice(mrp, 2)}
            </span>
          )}
        </p>

        {issue && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {issue}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-4">
          {maxQuantity > 0 && (
            <QuantitySelector
              value={quantity}
              min={1}
              max={maxQuantity}
              disabled={busy}
              onChange={(newQuantity) =>
                run(() => onQuantityChange(product._id, newQuantity))
              }
            />
          )}
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => run(() => onRemove(product._id), "Item removed")}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove
          </Button>
        </div>
      </div>
    </li>
  );
};

export default CartItem;
