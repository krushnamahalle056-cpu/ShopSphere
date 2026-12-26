import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import useFetch from "../../hooks/useFetch.js";
import {
  getReviews,
  getMyReview,
  createReview,
  updateReview,
  deleteReview,
} from "../../services/reviewService.js";
import Stars from "../ui/Stars.jsx";
import Pagination from "../ui/Pagination.jsx";
import Alert from "../ui/Alert.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import ReviewForm from "./ReviewForm.jsx";
import ReviewItem from "./ReviewItem.jsx";

const PAGE_SIZE = 5;

const ReviewsSection = ({ productId, onRatingChange }) => {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const { data, loading, error, reload } = useFetch(
    () => getReviews(productId, { page, limit: PAGE_SIZE }),
    [productId, page, refreshKey],
  );
  const {
    data: mineData,
    loading: mineLoading,
    reload: reloadMine,
  } = useFetch(
    () => (user ? getMyReview(productId) : Promise.resolve(null)),
    [productId, user?._id],
  );

  const reviews = data?.data?.reviews ?? [];
  const summary = data?.data?.summary ?? { avgRating: 0, numReviews: 0 };
  const distribution = data?.data?.distribution ?? {};
  const pagination = data?.pagination;
  const myReview = mineData?.data?.review ?? null;
  const firstLoad = loading && !data;

  // Your own review is shown in its own card, so it is left out of the list
  const visibleReviews = reviews.filter(
    (review) => review._id !== myReview?._id,
  );

  // After any change: update the rating at the top of the page and reload the list
  const afterChange = (result, text) => {
    onRatingChange(result.data.summary);
    setMessage(text);
    setEditing(false);
    setPage(1);
    setRefreshKey((key) => key + 1);
    reloadMine();
  };

  const handleCreate = async (values) =>
    afterChange(
      await createReview(productId, values),
      "Thanks! Your review has been posted.",
    );

  const handleUpdate = async (values) =>
    afterChange(
      await updateReview(myReview._id, values),
      "Your review has been updated.",
    );

  const handleDelete = async (reviewId) =>
    afterChange(await deleteReview(reviewId), "The review has been deleted.");

  const handlePageChange = (newPage) => {
    setPage(newPage);
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="reviews" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="text-2xl font-bold">
        Customer reviews
      </h2>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:self-start">
          {firstLoad ? (
            <div className="h-24 animate-pulse rounded bg-slate-200" />
          ) : summary.numReviews > 0 ? (
            <>
              <p className="text-4xl font-bold">
                {summary.avgRating.toFixed(1)}
              </p>
              <Stars value={summary.avgRating} className="h-5 w-5" />
              <p className="mt-1 text-sm text-slate-500">
                {summary.numReviews} review{summary.numReviews > 1 ? "s" : ""}
              </p>

              <ul className="mt-4 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = distribution[star] || 0;
                  const percent = Math.round(
                    (count / summary.numReviews) * 100,
                  );
                  return (
                    <li key={star} className="flex items-center gap-3 text-sm">
                      <span className="w-12 text-slate-600">{star} star</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-slate-500">
                        {count}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="text-sm text-slate-500">No customer reviews yet.</p>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          {message && <Alert variant="success">{message}</Alert>}

          {!user ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              Want to share your experience?{" "}
              <Link
                to="/login"
                state={{ from: location }}
                className="font-semibold text-brand-600 hover:underline"
              >
                Log in
              </Link>{" "}
              to write a review.
            </p>
          ) : mineLoading ? null : myReview ? (
            editing ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-semibold">Edit your review</h3>
                <ReviewForm
                  initial={myReview}
                  submitLabel="Update review"
                  onSubmit={handleUpdate}
                  onCancel={() => setEditing(false)}
                />
              </div>
            ) : (
              <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-5">
                <ReviewItem
                  review={myReview}
                  isMine
                  canDelete
                  onEdit={() => {
                    setMessage("");
                    setEditing(true);
                  }}
                  onDelete={handleDelete}
                />
              </div>
            )
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold">Write a review</h3>
              <ReviewForm submitLabel="Post review" onSubmit={handleCreate} />
            </div>
          )}

          <div aria-busy={loading}>
            {firstLoad && (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-xl bg-slate-200"
                  />
                ))}
              </div>
            )}

            {error && <ErrorState message={error} onRetry={reload} />}

            {!firstLoad &&
              !error &&
              visibleReviews.length === 0 &&
              !myReview && (
                <EmptyState
                  icon={MessageSquare}
                  title="No reviews yet"
                  message="Be the first to share your experience with this product."
                />
              )}

            {visibleReviews.length > 0 && (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5">
                {visibleReviews.map((review) => (
                  <li key={review._id} className="py-5">
                    <ReviewItem
                      review={review}
                      canDelete={isAdmin}
                      onDelete={handleDelete}
                    />
                  </li>
                ))}
              </ul>
            )}

            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
