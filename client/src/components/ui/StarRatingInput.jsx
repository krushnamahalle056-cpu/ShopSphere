import { useState } from "react";
import { Star } from "lucide-react";

const StarRatingInput = ({ value, onChange, error }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-slate-700">
        Your rating
      </legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            className="cursor-pointer"
            onMouseEnter={() => setHover(star)}
          >
            <input
              type="radio"
              name="rating"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="peer sr-only"
            />
            <span className="block rounded peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500">
              <Star
                className={`h-7 w-7 ${
                  star <= shown
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
                aria-hidden="true"
              />
            </span>
            <span className="sr-only">
              {star} star{star > 1 ? "s" : ""}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </fieldset>
  );
};

export default StarRatingInput;
