import asyncHandler from "../utils/asyncHandler.js";
import * as productImageService from "../services/productImageService.js";

export const uploadImages = asyncHandler(async (req, res) => {
  const product = await productImageService.addProductImages(
    req.params.id,
    req.files,
  );
  res
    .status(200)
    .json({ success: true, message: "Images uploaded", data: { product } });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const product = await productImageService.removeProductImage(
    req.params.id,
    req.query.publicId,
  );
  res
    .status(200)
    .json({ success: true, message: "Image removed", data: { product } });
});
