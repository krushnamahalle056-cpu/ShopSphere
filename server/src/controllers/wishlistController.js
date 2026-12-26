import asyncHandler from "../utils/asyncHandler.js";
import * as wishlistService from "../services/wishlistService.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const products = await wishlistService.getWishlist(req.user._id);
  res.status(200).json({ success: true, data: { products } });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const products = await wishlistService.addToWishlist(
    req.user._id,
    req.params.productId,
  );
  res
    .status(200)
    .json({ success: true, message: "Added to wishlist", data: { products } });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const products = await wishlistService.removeFromWishlist(
    req.user._id,
    req.params.productId,
  );
  res
    .status(200)
    .json({
      success: true,
      message: "Removed from wishlist",
      data: { products },
    });
});
