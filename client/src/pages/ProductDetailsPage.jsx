import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, PackageSearch } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getProduct } from "../services/productService.js";
import formatPrice from "../utils/formatPrice.js";
import Rating from "../components/ui/Rating.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ProductGallery from "../components/product/ProductGallery.jsx";
import ReviewsSection from "../components/product/ReviewsSection.jsx";
import PurchasePanel from "../components/product/PurchasePanel.jsx";

const DetailsSkeleton = () => (
  <div
    className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8"
    aria-busy="true"
  >
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="aspect-square rounded-2xl bg-slate-200" />
      <div className="space-y-4">
        <div className="h-4 w-1/4 rounded bg-slate-200" />
        <div className="h-8 w-3/4 rounded bg-slate-200" />
        <div className="h-6 w-1/3 rounded bg-slate-200" />
        <div className="h-10 w-1/2 rounded bg-slate-200" />
        <div className="h-24 w-full rounded bg-slate-200" />
      </div>
    </div>
  </div>
);

const StockStatus = ({ stock }) => {
  if (stock <= 0) {
    return <p className="font-semibold text-red-600">Out of stock</p>;
  }
  if (stock <= 5) {
    return (
      <p className="font-semibold text-amber-600">Only {stock} left in stock</p>
    );
  }
  return <p className="font-semibold text-green-700">In stock</p>;
};

const ProductDetailsPage = () => {
  const { slug } = useParams();
  const { data, loading, error, status, reload } = useFetch(
    () => getProduct(slug),
    [slug],
  );
  const product = data?.data?.product;

  // Set after someone posts, edits or deletes a review, so the rating on top updates at once
  const [ratingSummary, setRatingSummary] = useState(null);
  useEffect(() => {
    setRatingSummary(null);
  }, [slug]);

  useDocumentTitle(product?.name);

  if (loading) return <DetailsSkeleton />;

  if (status === 404) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={PackageSearch}
          title="Product not found"
          message="This product may have been removed or the link is incorrect."
          action={
            <Link
              to="/products"
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse all products
            </Link>
          }
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  if (!product) return null;

  const {
    name,
    brand,
    description,
    images,
    price,
    finalPrice,
    discountPercentage,
    avgRating,
    numReviews,
    stock,
    category,
  } = product;

  const shownRating = ratingSummary?.avgRating ?? avgRating;
  const shownCount = ratingSummary?.numReviews ?? numReviews;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link to="/" className="hover:text-brand-600">
              Home
            </Link>
          </li>
          {category && (
            <>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <li>
                <Link
                  to={`/products?category=${category.slug}`}
                  className="hover:text-brand-600"
                >
                  {category.name}
                </Link>
              </li>
            </>
          )}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <li aria-current="page" className="font-medium text-slate-700">
            {name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery key={product._id} images={images} name={name} />

        <div>
          {brand && (
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
              {brand}
            </p>
          )}
          <h1 className="mt-1 text-3xl font-bold leading-tight">{name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <Rating value={shownRating} count={shownCount} />
            <a
              href="#reviews"
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              See reviews
            </a>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold">
              {formatPrice(finalPrice)}
            </span>
            {discountPercentage > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatPrice(price)}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-700">
                  {discountPercentage}% off
                </span>
              </>
            )}
          </div>
          {discountPercentage > 0 && (
            <p className="mt-1 text-sm text-green-700">
              You save {formatPrice(price - finalPrice)}
            </p>
          )}

          <div className="mt-5 text-sm">
            <StockStatus stock={stock} />
          </div>
          <PurchasePanel key={product._id} product={product} />

          <section className="mt-8" aria-labelledby="description-heading">
            <h2 id="description-heading" className="text-lg font-semibold">
              About this product
            </h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-600">
              {description}
            </p>
          </section>

          <dl className="mt-8 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5 text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Category</dt>
              <dd className="font-medium">{category?.name ?? "-"}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Brand</dt>
              <dd className="font-medium">{brand || "-"}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-slate-500">Availability</dt>
              <dd className="font-medium">
                {stock > 0 ? "In stock" : "Out of stock"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-14 border-t border-slate-200 pt-10">
        <ReviewsSection
          key={product._id}
          productId={product._id}
          onRatingChange={setRatingSummary}
        />
      </div>
    </div>
  );
};

export default ProductDetailsPage;
