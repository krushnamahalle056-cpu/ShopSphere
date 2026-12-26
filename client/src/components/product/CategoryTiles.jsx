import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch.js";
import { getCategories } from "../../services/categoryService.js";
import { getCategoryIcon } from "../../utils/categoryIcons.js";

const CategoryTiles = () => {
  const { data, loading, error } = useFetch(() => getCategories());
  const categories = (data?.data?.categories ?? []).filter((c) => !c.parent); // top-level only

  // If categories cannot load, skip this section. The rest of the page still works.
  if (error || (!loading && categories.length === 0)) return null;

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8"
      aria-labelledby="categories-heading"
    >
      <h2 id="categories-heading" className="text-2xl font-bold">
        Shop by category
      </h2>

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }, (_, i) => (
              <li
                key={i}
                className="h-28 animate-pulse rounded-xl bg-slate-200"
              />
            ))
          : categories.map((category) => {
              const Icon = getCategoryIcon(category.slug);
              return (
                <li key={category._id}>
                  <Link
                    to={`/products?category=${category.slug}`}
                    className="flex h-28 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-center transition-shadow hover:shadow-md"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="px-2 text-sm font-semibold text-slate-800">
                      {category.name}
                    </span>
                  </Link>
                </li>
              );
            })}
      </ul>
    </section>
  );
};

export default CategoryTiles;
