import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import useAuth from "../hooks/useAuth.js";
import * as wishlistService from "../services/wishlistService.js";

export const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id;

  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loadedFor, setLoadedFor] = useState(null);

  const refreshWishlist = useCallback(async () => {
    if (!userId) return;
    setError("");
    try {
      const res = await wishlistService.fetchWishlist();
      setProducts(res.data.products);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadedFor(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      refreshWishlist();
    } else {
      setProducts([]);
      setError("");
      setLoadedFor(null);
    }
  }, [userId, refreshWishlist]);

  const ids = useMemo(
    () => new Set(products.map((product) => product._id)),
    [products],
  );

  const isWishlisted = useCallback((productId) => ids.has(productId), [ids]);

  // Adds the product if it is not in the wishlist, removes it if it is.
  // Returns true if the product is in the wishlist afterwards.
  const toggle = useCallback(
    async (productId) => {
      const wasListed = ids.has(productId);
      const res = wasListed
        ? await wishlistService.removeWishlistItem(productId)
        : await wishlistService.addWishlistItem(productId);
      setProducts(res.data.products);
      return !wasListed;
    },
    [ids],
  );

  const value = useMemo(
    () => ({
      products,
      count: products.length,
      loading: Boolean(userId) && loadedFor !== userId,
      error,
      refreshWishlist,
      isWishlisted,
      toggle,
    }),
    [products, userId, loadedFor, error, refreshWishlist, isWishlisted, toggle],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};
