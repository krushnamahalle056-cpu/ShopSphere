import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";

const CategoryButton = ({ active, indent = false, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
      indent ? "pl-7" : ""
    } ${active ? "bg-brand-50 font-semibold text-brand-700" : "text-slate-600 hover:bg-slate-100"}`}
  >
    {children}
  </button>
);

const ProductFilters = ({
  categories,
  category,
  minPrice,
  maxPrice,
  inStock,
  featured,
  hasFilters,
  onChange,
  onClear,
}) => {
  const [price, setPrice] = useState({ min: minPrice, max: maxPrice });
  const [priceError, setPriceError] = useState("");

  // Keep the price boxes in step with the URL (for example after "Clear all")
  useEffect(() => {
    setPrice({ min: minPrice, max: maxPrice });
    setPriceError("");
  }, [minPrice, maxPrice]);

  const parents = categories.filter((c) => !c.parent);
  const childrenOf = (id) => categories.filter((c) => c.parent?._id === id);

  const applyPrice = (e) => {
    e.preventDefault();
    const min = price.min === "" ? null : Number(price.min);
    const max = price.max === "" ? null : Number(price.max);

    const invalid = (n) => n !== null && (Number.isNaN(n) || n < 0);
    if (invalid(min) || invalid(max)) {
      setPriceError("Enter prices of 0 or more");
      return;
    }
    if (min !== null && max !== null && min > max) {
      setPriceError("Minimum price cannot be more than maximum");
      return;
    }

    setPriceError("");
    onChange({ minPrice: min ?? "", maxPrice: max ?? "" });
  };

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
      <section aria-labelledby="filter-categories">
        <h2
          id="filter-categories"
          className="text-sm font-semibold text-slate-900"
        >
          Categories
        </h2>
        <div className="mt-2 space-y-0.5">
          <CategoryButton
            active={!category}
            onClick={() => onChange({ category: "" })}
          >
            All products
          </CategoryButton>
          {parents.map((parent) => (
            <div key={parent._id}>
              <CategoryButton
                active={category === parent.slug}
                onClick={() => onChange({ category: parent.slug })}
              >
                {parent.name}
              </CategoryButton>
              {childrenOf(parent._id).map((child) => (
                <CategoryButton
                  key={child._id}
                  indent
                  active={category === child.slug}
                  onClick={() => onChange({ category: child.slug })}
                >
                  {child.name}
                </CategoryButton>
              ))}
            </div>
          ))}
        </div>
      </section>

      <form onSubmit={applyPrice} noValidate aria-labelledby="filter-price">
        <h2 id="filter-price" className="text-sm font-semibold text-slate-900">
          Price (₹)
        </h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Input
            label="Min"
            type="number"
            min="0"
            inputMode="numeric"
            value={price.min}
            onChange={(e) => setPrice((p) => ({ ...p, min: e.target.value }))}
          />
          <Input
            label="Max"
            type="number"
            min="0"
            inputMode="numeric"
            value={price.max}
            onChange={(e) => setPrice((p) => ({ ...p, max: e.target.value }))}
          />
        </div>
        {priceError && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {priceError}
          </p>
        )}
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="mt-3 w-full"
        >
          Apply price
        </Button>
      </form>

      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => onChange({ inStock: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-brand-600"
          />
          In stock only
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => onChange({ featured: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-brand-600"
          />
          Featured only
        </label>
      </div>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onClear} className="w-full">
          Clear all filters
        </Button>
      )}
    </div>
  );
};

export default ProductFilters;
