import { useState } from "react";
import toast from "react-hot-toast";
import { Heart } from "lucide-react";
import Button from "./Button.jsx";
import useWishlist from "../../hooks/useWishlist.js";
import useRequireLogin from "../../hooks/useRequireLogin.js";

// variant "icon": small round heart (on product cards). variant "full": button with text.
const WishlistButton = ({ productId, variant = "icon", className = "" }) => {
  const { isWishlisted, toggle } = useWishlist();
  const requireLogin = useRequireLogin();
  const [busy, setBusy] = useState(false);

  const active = isWishlisted(productId);

  const handleClick = async () => {
    if (!requireLogin()) return;

    setBusy(true);
    try {
      const nowListed = await toggle(productId);
      toast.success(nowListed ? "Added to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const heart = (
    <Heart
      className={`h-5 w-5 ${active ? "fill-red-500 text-red-500" : "text-slate-500"}`}
      aria-hidden="true"
    />
  );

  if (variant === "full") {
    return (
      <Button
        variant="outline"
        size="lg"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={active}
        className={className}
      >
        {heart}
        {active ? "In wishlist" : "Add to wishlist"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-60 ${className}`}
    >
      {heart}
    </button>
  );
};

export default WishlistButton;
