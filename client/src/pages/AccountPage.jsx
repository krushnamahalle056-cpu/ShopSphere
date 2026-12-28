import { Link, useNavigate } from "react-router-dom";
import { Heart, Package, ShoppingCart } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import Button from "../components/ui/Button.jsx";

const Detail = ({ label, value }) => (
  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
    <dt className="text-sm text-slate-500">{label}</dt>
    <dd className="text-sm font-medium text-slate-900">{value}</dd>
  </div>
);

const ShortcutLink = ({ to, icon: Icon, children }) => (
  <Link
    to={to}
    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-shadow hover:shadow-md"
  >
    <Icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
    {children}
  </Link>
);

const AccountPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">My account</h1>

      <nav
        className="mt-6 grid gap-3 sm:grid-cols-3"
        aria-label="Account shortcuts"
      >
        <ShortcutLink to="/orders" icon={Package}>
          My orders
        </ShortcutLink>
        <ShortcutLink to="/wishlist" icon={Heart}>
          Wishlist
        </ShortcutLink>
        <ShortcutLink to="/cart" icon={ShoppingCart}>
          Cart
        </ShortcutLink>
      </nav>

      <dl className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5">
        <Detail label="Name" value={user.name} />
        <Detail label="Email" value={user.email} />
        <Detail label="Phone" value={user.phone || "Not added"} />
        <Detail
          label="Account type"
          value={user.role === "admin" ? "Administrator" : "Customer"}
        />
        <Detail label="Member since" value={memberSince} />
      </dl>

      <Button variant="outline" onClick={handleLogout} className="mt-6">
        Log out
      </Button>
    </div>
  );
};

export default AccountPage;
