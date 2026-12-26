import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getProducts } from "../services/productService.js";
import { getCategories } from "../services/categoryService.js";
import cleanParams from "../utils/cleanParams.js";
import formatPrice from "../utils/formatPrice.js";
import ProductGrid, {
  ProductGridSkeleton,
} from "../components/ui/ProductGrid.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Button from "../components/ui/Button.jsx";
import ProductFilters from "../components/product/ProductFilters.jsx";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  ["newest", "Newest"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
  ["rating", "Top rated"],
  ["popular", "Best selling"],
];

// Ignore anything in the URL that is not a valid non-negative number
const cleanNumber = (value) =>
  value !== "" && !Number.isNaN(Number(value)) && Number(value) >= 0
    ? value
    : "";

const Chip = ({ label, onRemove, children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
    {children}
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="rounded-full p-0.5 hover:bg-brand-100"
    >
      <X className="h-3 w-3" aria-hidden="true" />
    </button>
  </span>
);

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Everything the page needs is read from the URL
  const rawSort = searchParams.get("sort") || "newest";
  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: cleanNumber(searchParams.get("minPrice") || ""),
    maxPrice: cleanNumber(searchParams.get("maxPrice") || ""),
    sort: SORT_OPTIONS.some(([value]) => value === rawSort)
      ? rawSort
      : "newest",
    inStock: searchParams.get("inStock") === "true",
    featured: searchParams.get("featured") === "true",
  };
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const hasFilters = Boolean(
    filters.search ||
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.inStock ||
    filters.featured,
  );

  useDocumentTitle(
    filters.search ? `Search: ${filters.search}` : "All products",
  );

  // Changes some URL params. Going to page 1 happens automatically unless keepPage is set.
  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (
        value === "" ||
        value === null ||
        value === undefined ||
        value === false
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (!keepPage) next.delete("page");
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams({});

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage }, { keepPage: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { data, loading, error, reload } = useFetch(
    () => getProducts(cleanParams({ ...filters, page, limit: PAGE_SIZE })),
    [searchParams.toString()],
  );
  const { data: categoryData } = useFetch(() => getCategories());

  const products = data?.data?.products ?? [];
  const pagination = data?.pagination;
  const categories = categoryData?.data?.categories ?? [];
  const categoryName =
    categories.find((c) => c.slug === filters.category)?.name ||
    filters.category;

  const from = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">
        {filters.search ? `Results for "${filters.search}"` : "All products"}
      </h1>

      <div className="mt-6 flex flex-col gap-8 lg:flex-row">
        <aside className="lg:w-64 lg:shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="filters-panel"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </Button>

          <div
            id="filters-panel"
            className={`${filtersOpen ? "mt-4 block" : "hidden"} lg:block`}
          >
            <ProductFilters
              categories={categories}
              category={filters.category}
              minPrice={filters.minPrice}
              maxPrice={filters.maxPrice}
              inStock={filters.inStock}
              featured={filters.featured}
              hasFilters={hasFilters}
              onChange={updateParams}
              onClear={clearAll}
            />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500" aria-live="polite">
              {loading
                ? "Loading products..."
                : pagination?.total
                  ? `Showing ${from}-${to} of ${pagination.total} products`
                  : ""}
            </p>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              Sort by
              <select
                value={filters.sort}
                onChange={(e) =>
                  updateParams({
                    sort: e.target.value === "newest" ? "" : e.target.value,
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              >
                {SORT_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {hasFilters && (
            <div
              className="mt-4 flex flex-wrap gap-2"
              aria-label="Active filters"
            >
              {filters.search && (
                <Chip
                  label="search"
                  onRemove={() => updateParams({ search: "" })}
                >
                  Search: {filters.search}
                </Chip>
              )}
              {filters.category && (
                <Chip
                  label="category"
                  onRemove={() => updateParams({ category: "" })}
                >
                  {categoryName}
                </Chip>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <Chip
                  label="price"
                  onRemove={() => updateParams({ minPrice: "", maxPrice: "" })}
                >
                  {filters.minPrice ? formatPrice(filters.minPrice) : "Any"} -{" "}
                  {filters.maxPrice ? formatPrice(filters.maxPrice) : "Any"}
                </Chip>
              )}
              {filters.inStock && (
                <Chip
                  label="in stock"
                  onRemove={() => updateParams({ inStock: false })}
                >
                  In stock
                </Chip>
              )}
              {filters.featured && (
                <Chip
                  label="featured"
                  onRemove={() => updateParams({ featured: false })}
                >
                  Featured
                </Chip>
              )}
            </div>
          )}

          <div className="mt-6" aria-busy={loading}>
            {loading && <ProductGridSkeleton count={PAGE_SIZE} compact />}

            {error && <ErrorState message={error} onRetry={reload} />}

            {!loading && !error && products.length === 0 && (
              <EmptyState
                icon={PackageSearch}
                title="No products found"
                message="Try a different search or remove some filters."
                action={
                  hasFilters && (
                    <Button variant="outline" onClick={clearAll}>
                      Clear all filters
                    </Button>
                  )
                }
              />
            )}

            {!loading && !error && products.length > 0 && (
              <>
                <ProductGrid products={products} compact />
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
