import { useState } from "react";
import Stars from "../ui/Stars.jsx";
import Button from "../ui/Button.jsx";
import Alert from "../ui/Alert.jsx";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const ReviewItem = ({
  review,
  isMine = false,
  canDelete = false,
  onEdit,
  onDelete,
}) => {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const name = isMine ? "You" : review.user?.name || "Deleted user";

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      await onDelete(review._id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-slate-900">{name}</span>
        <Stars value={review.rating} />
        <span className="sr-only">Rated {review.rating} out of 5</span>
        <time dateTime={review.createdAt} className="text-xs text-slate-400">
          {formatDate(review.createdAt)}
        </time>
      </div>

      {review.comment && (
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {review.comment}
        </p>
      )}

      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}

      {(isMine || canDelete) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {isMine && onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              Edit
            </Button>
          )}
          {confirming ? (
            <>
              <span className="text-sm text-slate-600">
                Delete this review?
              </span>
              <Button
                variant="danger"
                size="sm"
                loading={busy}
                onClick={handleDelete}
              >
                Yes, delete
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirming(false)}
                disabled={busy}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirming(true)}
            >
              Delete
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewItem;
