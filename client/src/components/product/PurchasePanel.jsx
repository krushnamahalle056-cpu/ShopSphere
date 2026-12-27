import { useState } from "react";
import QuantitySelector from "../ui/QuantitySelector.jsx";
import AddToCartButton from "../ui/AddToCartButton.jsx";
import WishlistButton from "../ui/WishlistButton.jsx";

const MAX_PER_ITEM = 10;

const PurchasePanel = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const inStock = product.stock > 0;
  const maxQuantity = Math.min(MAX_PER_ITEM, product.stock);

  return (
    <div className="mt-6 space-y-4">
      {inStock && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-700">Quantity</span>
          <QuantitySelector
            value={quantity}
            min={1}
            max={maxQuantity}
            onChange={setQuantity}
          />
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <AddToCartButton
          productId={product._id}
          inStock={inStock}
          quantity={quantity}
          size="lg"
        />
        <WishlistButton productId={product._id} variant="full" />
      </div>
    </div>
  );
};

export default PurchasePanel;
