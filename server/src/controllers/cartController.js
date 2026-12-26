import asyncHandler from "../utils/asyncHandler.js";
import * as cartService from "../services/cartService.js";

export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  res.status(200).json({ success: true, data: { cart } });
});

export const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await cartService.addItem(req.user._id, productId, quantity);
  res
    .status(200)
    .json({ success: true, message: "Item added to cart", data: { cart } });
});

export const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(
    req.user._id,
    req.params.productId,
    req.body.quantity,
  );
  res
    .status(200)
    .json({ success: true, message: "Cart updated", data: { cart } });
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.productId);
  res
    .status(200)
    .json({ success: true, message: "Item removed from cart", data: { cart } });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  res
    .status(200)
    .json({ success: true, message: "Cart cleared", data: { cart } });
});
