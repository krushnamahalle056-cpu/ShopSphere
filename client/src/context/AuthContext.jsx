import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as authService from "../services/authService.js";
import { getToken, setToken, removeToken } from "../utils/tokenStorage.js";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // We only need to wait if a saved token has to be checked
  const [loading, setLoading] = useState(Boolean(getToken()));

  // On page load: if a token is saved, ask the backend who it belongs to
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;

    authService
      .fetchCurrentUser()
      .then((res) => {
        if (!cancelled) setUser(res.data.user);
      })
      .catch((err) => {
        // Invalid or expired token: forget it. A network error keeps the token.
        if (err.status === 401) removeToken();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // api.js sends this event when the token stops working
  useEffect(() => {
    const handleLogout = () => setUser(null);
    window.addEventListener("auth:logout", handleLogout);
    return () => window.removeEventListener("auth:logout", handleLogout);
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authService.loginUser(credentials);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (details) => {
    const res = await authService.registerUser(details);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  // JWT is stateless, so logging out just means forgetting the token
  const logout = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
