import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import CategoryTiles from "../components/product/CategoryTiles.jsx";
import ProductSection from "../components/product/ProductSection.jsx";

const PromoCard = ({ to, eyebrow, title, cta, gradient }) => (
  <Link
    to={to}
    className={`group flex flex-col justify-between rounded-2xl bg-gradient-to-br p-8 text-white ${gradient}`}
  >
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest opacity-80">
        {eyebrow}
      </p>
      <h3 className="mt-2 max-w-xs text-2xl font-bold leading-snug">{title}</h3>
    </div>
    <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">
      {cta}
      <ArrowRight
        className="h-4 w-4 transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  </Link>
);

const HomePage = () => {
  useDocumentTitle();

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
          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Shop all products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CategoryTiles />

      <ProductSection
        id="featured"
        title="Featured products"
        subtitle="Hand-picked favourites"
        params={{ featured: true, limit: 8 }}
        viewAllTo="/products?featured=true"
      />

      <section
        className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
        aria-label="Promotions"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <PromoCard
            to="/products?category=electronics"
            eyebrow="Tech corner"
            title="Upgrade your everyday tech"
            cta="Shop electronics"
            gradient="from-slate-900 to-slate-600"
          />
          <PromoCard
            to="/products?category=fashion"
            eyebrow="Style edit"
            title="Fresh looks for every day"
            cta="Shop fashion"
            gradient="from-amber-500 to-orange-600"
          />
        </div>
      </section>

      <ProductSection
        id="best-sellers"
        title="Best sellers"
        subtitle="What other shoppers buy the most"
        params={{ sort: "popular", limit: 4 }}
        viewAllTo="/products?sort=popular"
      />

      <ProductSection
        id="trending"
        title="Trending now"
        subtitle="Top rated by our customers"
        params={{ sort: "rating", limit: 4 }}
        viewAllTo="/products?sort=rating"
      />
    </>
  );
};

export default HomePage;
