import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { isRealImage } from "../utils/imageSignature.js";
import { uploadImage, deleteImage } from "./uploadService.js";

const MAX_IMAGES = 8;

export const addProductImages = async (productId, files) => {
  if (!files || files.length === 0) {
    throw new ApiError(
      400,
      "Please attach at least one image (field name: images)",
    );
  }

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  if (product.images.length + files.length > MAX_IMAGES) {
    throw new ApiError(
      400,
      `A product can have at most ${MAX_IMAGES} images. It already has ${product.images.length}.`,
    );
  }

  for (const file of files) {
    if (!isRealImage(file.buffer)) {
      throw new ApiError(
        400,
        `"${file.originalname}" is not a valid JPG, PNG or WEBP image`,
      );
    }
  }

  const uploaded = [];
  try {
    for (const file of files) {
      uploaded.push(await uploadImage(file.buffer));
    }
    product.images.push(...uploaded);
    await product.save();
  } catch (error) {
    // Do not leave unused images in Cloudinary if something failed
    await Promise.allSettled(
      uploaded.map((image) => deleteImage(image.publicId)),
    );
    throw error;
  }

  return product;
};

export const removeProductImage = async (productId, publicId) => {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  const hasImage = product.images.some((image) => image.publicId === publicId);
  if (!hasImage) throw new ApiError(404, "Image not found on this product");

  await deleteImage(publicId);
  product.images = product.images.filter(
    (image) => image.publicId !== publicId,
  );
  await product.save();

  return product;
};
