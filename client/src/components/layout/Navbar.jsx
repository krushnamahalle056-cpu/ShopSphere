import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, ShoppingCart, User } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import useCart from "../../hooks/useCart.js";
import useWishlist from "../../hooks/useWishlist.js";
import Button from "../ui/Button.jsx";
import SearchBar from "./SearchBar.jsx";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-brand-600 ${
    isActive ? "text-brand-600" : "text-slate-600"
  }`;

// Round icon link with a small number badge (cart, wishlist)
const IconLink = ({ to, label, count, children }) => (
  <NavLink
    to={to}
    aria-label={
      count > 0 ? `${label}, ${count} item${count > 1 ? "s" : ""}` : label
    }
    className={({ isActive }) =>
      `relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-slate-100 ${
        isActive ? "text-brand-600" : "text-slate-600"
      }`
    }
  >
    {children}
    {count > 0 && (
      <span
        className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white"
        aria-hidden="true"
      >
        {count > 99 ? "99+" : count}
      </span>
    )}
  </NavLink>
);

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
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

        <div className="flex items-center gap-1 sm:gap-3">
          <NavLink
            to="/products"
            end
            className={(state) => `${linkClass(state)} mr-2 hidden sm:inline`}
          >
            Products
          </NavLink>

          <IconLink to="/wishlist" label="Wishlist" count={wishlistCount}>
            <Heart className="h-5 w-5" aria-hidden="true" />
          </IconLink>
          <IconLink to="/cart" label="Cart" count={itemCount}>
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          </IconLink>

          {/* Nothing is shown until we know if the user is logged in (no flicker) */}
          {!loading &&
            (user ? (
              <>
                {user.role === "admin" && (
                  <NavLink
                    to="/admin"
                    className={(state) =>
                      `${linkClass(state)} hidden sm:inline`
                    }
                  >
                    Admin
                  </NavLink>
                )}
                <NavLink
                  to="/orders"
                  className={(state) => `${linkClass(state)} hidden sm:inline`}
                >
                  Orders
                </NavLink>
                <NavLink to="/account" className={linkClass}>
                  <span className="flex items-center gap-1.5 px-1">
                    <User
                      className="h-5 w-5 sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                    <span className="sr-only sm:not-sr-only">
                      {user.name.split(" ")[0]}
                    </span>
                  </span>
                </NavLink>
                <span className="hidden sm:inline">
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </span>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={(state) => `${linkClass(state)} hidden sm:inline`}
                >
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
