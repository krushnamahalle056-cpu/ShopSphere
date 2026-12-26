import { Star } from "lucide-react";

// Shows 1 to 5 filled stars. Hidden from screen readers (the text next to it says the rating).
const Stars = ({ value = 0, className = "h-4 w-4" }) => (
  <span className="inline-flex" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`${className} ${
          star <= Math.round(value)
            ? "fill-amber-400 text-amber-400"
            : "text-slate-300"
        }`}
      />
    ))}
  </span>
);

export default Stars;
