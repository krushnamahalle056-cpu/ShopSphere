import { Star } from "lucide-react";

const Rating = ({ value = 0, count = 0 }) => {
  if (!count) {
    return <p className="text-xs text-slate-400">No reviews yet</p>;
  }

  return (
    <p className="flex items-center gap-1 text-xs text-slate-600">
      <Star
        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
        aria-hidden="true"
      />
      <span className="font-semibold">{value.toFixed(1)}</span>
      <span className="text-slate-400">({count})</span>
      <span className="sr-only">
        rated {value.toFixed(1)} out of 5 from {count} reviews
      </span>
    </p>
  );
};

export default Rating;
