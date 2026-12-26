import asyncHandler from "../utils/asyncHandler.js";
import * as reviewService from "../services/reviewService.js";

export const getReviews = asyncHandler(async (req, res) => {
  const { reviews, summary, distribution, pagination } =
    await reviewService.listReviews(req.params.productId, req.query);
  res
    .status(200)
    .json({
      success: true,
      data: { reviews, summary, distribution },
      pagination,
    });
});

export const getMyReview = asyncHandler(async (req, res) => {
  const review = await reviewService.getMyReview(
    req.user._id,
    req.params.productId,
  );
  res.status(200).json({ success: true, data: { review } });
});

export const createReview = asyncHandler(async (req, res) => {
  const { review, summary } = await reviewService.createReview(
    req.user._id,
    req.params.productId,
    req.body,
  );
  res
    .status(201)
    .json({
      success: true,
      message: "Review posted",
      data: { review, summary },
    });
});

export const updateReview = asyncHandler(async (req, res) => {
  const { review, summary } = await reviewService.updateReview(
    req.user._id,
    req.params.id,
    req.body,
  );
  res
    .status(200)
    .json({
      success: true,
      message: "Review updated",
      data: { review, summary },
    });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const summary = await reviewService.deleteReview(req.user, req.params.id);
  res
    .status(200)
    .json({ success: true, message: "Review deleted", data: { summary } });
});
