import { PackageSearch } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import { getProducts } from "../services/productService.js";
import ProductCard from "../components/ui/ProductCard.jsx";
import ProductCardSkeleton from "../components/ui/ProductCardSkeleton.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const gridClass =
  "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4";

const HomePage = () => {
  const { data, loading, error, reload } = useFetch(() =>
    getProducts({ featured: true, limit: 8 }),
  );
  const products = data?.data?.products ?? [];

  return (
    <>
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-100">
            Welcome to ShopSphere
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Everything you need, delivered to your door.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-brand-100">
            Electronics, fashion, home essentials, books and fitness gear at
            honest prices.
          </p>
          <a
            href="#featured"
            className="mt-8 inline-flex rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Explore featured products
          </a>
        </div>
      </section>

      <section
        id="featured"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        aria-labelledby="featured-heading"
      >
        <h2 id="featured-heading" className="text-2xl font-bold">
          Featured products
        </h2>

        <div className="mt-6" aria-busy={loading}>
          {loading && (
            <div className={gridClass}>
              {Array.from({ length: 8 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}

          {error && <ErrorState message={error} onRetry={reload} />}

          {!loading && !error && products.length === 0 && (
            <EmptyState
              icon={PackageSearch}
              title="No featured products yet"
              message="Check back soon. New products are added regularly."
            />
          )}

          {!loading && !error && products.length > 0 && (
            <div className={gridClass}>
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default HomePage;
