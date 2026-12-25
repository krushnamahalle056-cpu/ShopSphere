import { Link, NavLink } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-brand-600 ${
    isActive ? "text-brand-600" : "text-slate-600"
  }`;

const Navbar = () => (
  <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
    <nav
      className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      aria-label="Main"
    >
      <Link
        to="/"
        className="flex items-center gap-2 text-xl font-bold text-brand-700"
      >
        <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        ShopSphere
      </Link>

      <div className="flex items-center gap-6">
        <NavLink to="/" end className={linkClass}>
          Home
        </NavLink>
      </div>
    </nav>
  </header>
);

export default Navbar;
