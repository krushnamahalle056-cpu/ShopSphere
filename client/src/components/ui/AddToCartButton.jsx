import { useState } from "react";
import toast from "react-hot-toast";
import { ShoppingCart } from "lucide-react";
import Button from "./Button.jsx";
import useCart from "../../hooks/useCart.js";
import useRequireLogin from "../../hooks/useRequireLogin.js";

const AddToCartButton = ({
  productId,
  inStock,
  quantity = 1,
  size = "md",
  className = "",
}) => {
  const { addToCart } = useCart();
  const requireLogin = useRequireLogin();
  const [busy, setBusy] = useState(false);

  if (!inStock) {
    return (
      <Button variant="outline" size={size} disabled className={className}>
        Out of stock
      </Button>
    );
  }

  const handleClick = async () => {
    if (!requireLogin()) return;

    setBusy(true);
    try {
      await addToCart(productId, quantity);
      toast.success("Added to cart");
    } catch (err) {
      toast.error(err.message); // for example "Only 3 left in stock"
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      size={size}
      loading={busy}
      onClick={handleClick}
      className={className}
    >
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      Add to cart
    </Button>
  );
};

export default AddToCartButton;
