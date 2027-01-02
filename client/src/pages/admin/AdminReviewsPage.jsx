import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { MessageSquare } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import { fetchAdminReviews } from "../../services/adminService.js";
import { deleteReview } from "../../services/reviewService.js";
import cleanParams from "../../utils/cleanParams.js";
import formatDate from "../../utils/formatDate.js";
import Stars from "../../components/ui/Stars.jsx";
import Button from "../../components/ui/Button.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import {
  tableWrap,
  table,
  thead,
  th,
  td,
} from "../../components/admin/tableStyles.js";

const PAGE_SIZE = 10;
const RATING_TABS = [
  ["", "All"],
  ["5", "5 star"],
  ["4", "4 star"],
  ["3", "3 star"],
  ["2", "2 star"],
  ["1", "1 star"],
];

const AdminReviewsPage = () => {
  useDocumentTitle("Admin: Reviews");
  const [searchParams, setSearchParams] = useSearchParams();

  const rawRating = searchParams.get("rating") || "";
  const rating = RATING_TABS.some(([value]) => value === rawRating)
    ? rawRating
    : "";
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined)
        next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete("page");
    setSearchParams(next);
  };

  const { data, loading, error, reload } = useFetch(
    () => fetchAdminReviews(cleanParams({ rating, page, limit: PAGE_SIZE })),
    [searchParams.toString()],
  );
  const reviews = data?.data?.reviews ?? [];
  const pagination = data?.pagination;

  const handleDelete = async (review) => {
    setBusyId(review._id);
    try {
      await deleteReview(review._id); // the same API customers use. Admins are allowed to delete any review.
      toast.success("Review deleted. The product rating was updated.");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="mt-1 text-sm text-slate-500">
          Remove reviews that are abusive, fake or off-topic. The product's
          rating is recalculated automatically.
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by rating"
      >
        {RATING_TABS.map(([value, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => updateParams({ rating: value })}
            aria-pressed={rating === value}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              rating === value
                ? "bg-brand-600 text-white"
                : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading reviews" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && reviews.length === 0 && (
          <EmptyState
            icon={MessageSquare}
            title="No reviews found"
            message="Nothing to moderate here."
          />
        )}

        {!error && reviews.length > 0 && (
          <>
            <div className={tableWrap}>
              <table className={table}>
                <thead className={thead}>
                  <tr>
                    <th scope="col" className={th}>
                      Product
                    </th>
                    <th scope="col" className={th}>
                      Reviewer
                    </th>
                    <th scope="col" className={th}>
                      Rating
                    </th>
                    <th scope="col" className={th}>
                      Review
                    </th>
                    <th scope="col" className={th}>
                      Date
                    </th>
                    <th scope="col" className={th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reviews.map((review) => (
                    <tr key={review._id}>
                      <td className={td}>
                        {review.product ? (
                          <Link
                            to={`/products/${review.product.slug}`}
                            className="max-w-[12rem] font-medium text-brand-600 hover:underline"
                          >
                            {review.product.name}
                          </Link>
                        ) : (
                          <span className="text-slate-500">
                            Removed product
                          </span>
                        )}
                      </td>
                      <td className={td}>
                        <p className="font-medium">
                          {review.user?.name ?? "Deleted user"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {review.user?.email}
                        </p>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        <Stars value={review.rating} />
                        <span className="sr-only">
                          {review.rating} out of 5
                        </span>
                      </td>
                      <td className={`${td} max-w-sm`}>
                        {review.comment ? (
                          <p className="whitespace-pre-line text-slate-700">
                            {review.comment}
                          </p>
                        ) : (
                          <span className="text-slate-400">No comment</span>
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {formatDate(review.createdAt)}
                      </td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        {confirmId === review._id ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="text-xs text-slate-600">
                              Delete?
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              loading={busyId === review._id}
                              onClick={() => handleDelete(review)}
                            >
                              Yes
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busyId === review._id}
                              onClick={() => setConfirmId(null)}
                            >
                              No
                            </Button>
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirmId(review._id)}
                          >
                            Delete
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(newPage) =>
                  updateParams({ page: newPage }, { keepPage: true })
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminReviewsPage;
