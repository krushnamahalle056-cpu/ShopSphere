import User from "../models/User.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

const PRODUCT_FIELDS =
  "name slug brand images price discountPercentage finalPrice avgRating numReviews stock isActive";

// Hidden (inactive) products are left out of the list
export const getWishlist = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "wishlist",
    match: { isActive: true },
    select: PRODUCT_FIELDS,
  });
  return user.wishlist;
};

export const addToWishlist = async (userId, productId) => {
  const exists = await Product.exists({ _id: productId, isActive: true });
  if (!exists) throw new ApiError(404, "Product not found");

  // $addToSet adds the id only if it is not already there
  await User.updateOne({ _id: userId }, { $addToSet: { wishlist: productId } });
  return getWishlist(userId);
};

export const removeFromWishlist = async (userId, productId) => {
  await User.updateOne({ _id: userId }, { $pull: { wishlist: productId } });
  return getWishlist(userId);
};
