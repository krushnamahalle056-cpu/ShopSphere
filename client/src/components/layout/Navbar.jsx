import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, User } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import Button from "../ui/Button.jsx";
import SearchBar from "./SearchBar.jsx";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-brand-600 ${
    isActive ? "text-brand-600" : "text-slate-600"
  }`;

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-xl font-bold text-brand-700"
        >
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          ShopSphere
        </Link>

        {/* Search is on this row for wide screens, and on its own row for phones */}
        <SearchBar className="hidden max-w-md flex-1 md:block" />

        <div className="flex items-center gap-3 sm:gap-6">
          <NavLink
            to="/products"
            end
            className={(state) => `${linkClass(state)} hidden sm:inline`}
          >
            Products
          </NavLink>

          {/* Nothing is shown until we know if the user is logged in (no flicker) */}
          {!loading &&
            (user ? (
              <>
                <NavLink to="/account" className={linkClass}>
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" aria-hidden="true" />
                    {user.name.split(" ")[0]}
                  </span>
                </NavLink>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Login
                </NavLink>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  Sign up
                </Link>
              </>
            ))}
        </div>
      </nav>

      <div className="flex items-center gap-4 border-t border-slate-100 px-4 py-2 md:hidden">
        <SearchBar className="flex-1" />
        <NavLink to="/products" end className={linkClass}>
          Browse
        </NavLink>
      </div>
    </header>
  );
};

export default Navbar;
