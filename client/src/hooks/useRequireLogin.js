import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "./useAuth.js";

// const requireLogin = useRequireLogin();  ...  if (!requireLogin()) return;
const useRequireLogin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (user) return true;
    toast("Please log in to continue");
    navigate("/login", { state: { from: location } });
    return false;
  }, [user, navigate, location]);
};

export default useRequireLogin;
