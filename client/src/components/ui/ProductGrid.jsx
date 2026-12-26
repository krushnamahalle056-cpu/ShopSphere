import ProductCard from "./ProductCard.jsx";
import ProductCardSkeleton from "./ProductCardSkeleton.jsx";

const wideGrid =
  "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4";
const compactGrid = "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3"; // next to a sidebar

const ProductGrid = ({ products, compact = false }) => (
  <div className={compact ? compactGrid : wideGrid}>
    {products.map((product) => (
      <ProductCard key={product._id} product={product} />
    ))}
  </div>
);

export const ProductGridSkeleton = ({ count = 4, compact = false }) => (
  <div className={compact ? compactGrid : wideGrid}>
    {Array.from({ length: count }, (_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

export default ProductGrid;
