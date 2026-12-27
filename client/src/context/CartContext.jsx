import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import useAuth from "../hooks/useAuth.js";
import * as cartService from "../services/cartService.js";

const EMPTY_CART = {
  items: [],
  summary: { itemCount: 0, subtotal: 0, discount: 0, total: 0 },
};

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id;

  const [cart, setCart] = useState(EMPTY_CART);
  const [error, setError] = useState("");
  const [loadedFor, setLoadedFor] = useState(null); // which user's cart we have loaded

  const refreshCart = useCallback(async () => {
    if (!userId) return;
    setError("");
    try {
      const res = await cartService.fetchCart();
      setCart(res.data.cart);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadedFor(userId);
    }
  }, [userId]);

  // Load the cart when someone logs in, empty it when they log out
  useEffect(() => {
    if (userId) {
      refreshCart();
    } else {
      setCart(EMPTY_CART);
      setError("");
      setLoadedFor(null);
    }
  }, [userId, refreshCart]);

  // Each action sends the change to the server and keeps the cart it sends back
  const addToCart = useCallback(async (productId, quantity = 1) => {
    const res = await cartService.addCartItem(productId, quantity);
    setCart(res.data.cart);
  }, []);

  const updateQuantity = useCallback(async (productId, quantity) => {
    const res = await cartService.updateCartItem(productId, quantity);
    setCart(res.data.cart);
  }, []);

  const removeItem = useCallback(async (productId) => {
    const res = await cartService.removeCartItem(productId);
    setCart(res.data.cart);
  }, []);

  const value = useMemo(
    () => ({
      cart,
      itemCount: cart.summary.itemCount,
      loading: Boolean(userId) && loadedFor !== userId,
      error,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
    }),
    [
      cart,
      userId,
      loadedFor,
      error,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
