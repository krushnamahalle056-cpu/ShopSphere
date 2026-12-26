import mongoose from "mongoose";
import Review from "../models/Review.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import pick from "../utils/pick.js";
import { parsePagination, buildPagination } from "../utils/pagination.js";

const toObjectId = (id) => new mongoose.Types.ObjectId(String(id));

// { 1: n, 2: n, 3: n, 4: n, 5: n } = how many reviews gave each rating
const getDistribution = async (productId) => {
  const rows = await Review.aggregate([
    { $match: { product: toObjectId(productId) } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  rows.forEach((row) => {
    distribution[row._id] = row.count;
  });
  return distribution;
};

const summarize = (distribution) => {
  const numReviews = Object.values(distribution).reduce(
    (sum, count) => sum + count,
    0,
  );
  const totalStars = Object.entries(distribution).reduce(
    (sum, [star, count]) => sum + Number(star) * count,
    0,
  );
  return {
    avgRating: numReviews ? Math.round((totalStars / numReviews) * 10) / 10 : 0,
    numReviews,
  };
};

// Recalculates the product's rating from its real reviews
const refreshProductRating = async (productId) => {
  const summary = summarize(await getDistribution(productId));
  await Product.updateOne({ _id: productId }, summary);
  return summary;
};

const ensureProductExists = async (productId) => {
  const exists = await Product.exists({ _id: productId, isActive: true });
  if (!exists) throw new ApiError(404, "Product not found");
};

export const listReviews = async (productId, query) => {
  await ensureProductExists(productId);
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 5 });
  const filter = { product: productId };

  const [reviews, total, distribution] = await Promise.all([
    Review.find(filter)
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
    getDistribution(productId),
  ]);

  return {
    reviews,
    distribution,
    summary: summarize(distribution),
    pagination: buildPagination(total, page, limit),
  };
};

export const getMyReview = (userId, productId) =>
  Review.findOne({ user: userId, product: productId });

export const createReview = async (userId, productId, body) => {
  await ensureProductExists(productId);
  const { rating, comment } = pick(body, ["rating", "comment"]);

  let review;
  try {
    review = await Review.create({
      user: userId,
      product: productId,
      rating,
      comment,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "You have already reviewed this product");
    }
    throw error;
  }

  const summary = await refreshProductRating(productId);
  return { review, summary };
};

export const updateReview = async (userId, reviewId, body) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new ApiError(404, "Review not found");
  if (String(review.user) !== String(userId)) {
    throw new ApiError(403, "You can only edit your own review");
  }

  const data = pick(body, ["rating", "comment"]);
  if (Object.keys(data).length === 0)
    throw new ApiError(400, "Nothing to update");

  Object.assign(review, data);
  await review.save();

  const summary = await refreshProductRating(review.product);
  return { review, summary };
};

export const deleteReview = async (user, reviewId) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new ApiError(404, "Review not found");

  const isOwner = String(review.user) === String(user._id);
  if (!isOwner && user.role !== "admin") {
    throw new ApiError(403, "You can only delete your own review");
  }

  await review.deleteOne();
  return refreshProductRating(review.product);
};
