import { Link } from "react-router-dom";
import { ArrowRight, PackageSearch } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import { getProducts } from "../../services/productService.js";
import ProductGrid, { ProductGridSkeleton } from "../ui/ProductGrid.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import EmptyState from "../ui/EmptyState.jsx";

const ProductSection = ({ id, title, subtitle, params, viewAllTo }) => {
  const { data, loading, error, reload } = useFetch(
    () => getProducts(params),
    [JSON.stringify(params)],
  );
  const products = data?.data?.products ?? [];

  return (
    <section
      id={id}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      aria-labelledby={`${id}-heading`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={`${id}-heading`} className="text-2xl font-bold">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="mt-6" aria-busy={loading}>
        {loading && <ProductGridSkeleton count={params.limit ?? 4} />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && products.length === 0 && (
          <EmptyState
            icon={PackageSearch}
            title="Nothing here yet"
            message="Products will show up here soon."
          />
        )}
        {!loading && !error && products.length > 0 && (
          <ProductGrid products={products} />
        )}
      </div>
    </section>
  );
};

export default ProductSection;
