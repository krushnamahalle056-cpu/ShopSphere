import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import useWishlist from "../hooks/useWishlist.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import ProductGrid from "../components/ui/ProductGrid.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const WishlistPage = () => {
  useDocumentTitle("My wishlist");
  const { products, loading, error, refreshWishlist } = useWishlist();

  if (loading) return <Spinner label="Loading your wishlist" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">
        My wishlist{" "}
        {products.length > 0 && (
          <span className="text-base font-normal text-slate-500">
            ({products.length})
          </span>
        )}
      </h1>

      <div className="mt-6">
        {error && <ErrorState message={error} onRetry={refreshWishlist} />}

        {!error && products.length === 0 && (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            message="Tap the heart on any product to save it for later."
            action={
              <Link
                to="/products"
                className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Browse products
              </Link>
            }
          />
        )}

        {!error && products.length > 0 && <ProductGrid products={products} />}
      </div>
    </div>
  );
};

export default WishlistPage;
