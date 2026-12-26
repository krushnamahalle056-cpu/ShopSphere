import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Spinner from "../ui/Spinner.jsx";

// Login and register pages are only for people who are not logged in
const GuestRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return <Spinner label="Checking your session" />;
  if (user) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default GuestRoute;
