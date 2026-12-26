import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Button from "../components/ui/Button.jsx";

const Detail = ({ label, value }) => (
  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
    <dt className="text-sm text-slate-500">{label}</dt>
    <dd className="text-sm font-medium text-slate-900">{value}</dd>
  </div>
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
