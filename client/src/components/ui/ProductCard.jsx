import { Link } from "react-router-dom";
import Rating from "./Rating.jsx";
import WishlistButton from "./WishlistButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";
import formatPrice from "../../utils/formatPrice.js";

const ProductCard = ({ product }) => {
  const {
    _id,
    slug,
    name,
    brand,
    images,
    price,
    finalPrice,
    discountPercentage,
    avgRating,
    numReviews,
    inStock,
  } = product;
  const image = images?.[0]?.url;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-lg">
      <div className="relative">
        <Link
          to={`/products/${slug}`}
          className="relative block aspect-square overflow-hidden bg-slate-100"
          tabIndex={-1}
          aria-hidden="true"
        >
          {image ? (
            <img
              src={image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No image
            </div>
          )}
          {discountPercentage > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
              {discountPercentage}% OFF
            </span>
          )}
          {!inStock && (
            <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
              Out of stock
            </span>
          )}
        </Link>
        <WishlistButton productId={_id} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {brand && (
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {brand}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
          <Link to={`/products/${slug}`} className="hover:text-brand-600">
            {name}
          </Link>
        </h3>
        <Rating value={avgRating} count={numReviews} />
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(finalPrice)}
          </span>
          {discountPercentage > 0 && (
            <span className="text-sm text-slate-400 line-through">
              {formatPrice(price)}
            </span>
          )}
        </div>
        <AddToCartButton
          productId={_id}
          inStock={inStock}
          size="sm"
          className="mt-2 w-full"
        />
      </div>
    </article>
  );
};

export default ProductCard;
