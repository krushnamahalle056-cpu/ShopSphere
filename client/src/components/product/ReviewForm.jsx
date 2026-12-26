import { useState } from "react";
import StarRatingInput from "../ui/StarRatingInput.jsx";
import Button from "../ui/Button.jsx";
import Alert from "../ui/Alert.jsx";
import { fieldErrorsFrom } from "../../utils/validators.js";

const MAX_COMMENT = 1000;

const ReviewForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const next = {};
    if (!rating) next.rating = "Please choose a rating";
    if (comment.length > MAX_COMMENT)
      next.comment = `Comment cannot exceed ${MAX_COMMENT} characters`;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
    } catch (err) {
      const fieldErrors = fieldErrorsFrom(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
      {formError && <Alert>{formError}</Alert>}

      <StarRatingInput
        value={rating}
        onChange={(value) => {
          setRating(value);
          setErrors((prev) => ({ ...prev, rating: "" }));
        }}
        error={errors.rating}
      />

      <div>
        <label
          htmlFor="review-comment"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Your review{" "}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-invalid={Boolean(errors.comment)}
          className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
            errors.comment ? "border-red-400" : "border-slate-300"
          }`}
          placeholder="What did you like or dislike?"
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-red-600">{errors.comment}</span>
          <span
            className={
              comment.length > MAX_COMMENT ? "text-red-600" : "text-slate-400"
            }
          >
            {comment.length}/{MAX_COMMENT}
          </span>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default ReviewForm;
