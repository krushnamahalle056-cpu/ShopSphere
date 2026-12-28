import { Check } from "lucide-react";

const STEPS = [
  ["confirmed", "Confirmed"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
];

// Shows how far the order has come. A "pending" order has not reached the first step yet.
const OrderTimeline = ({ status }) => {
  const currentIndex = STEPS.findIndex(([key]) => key === status);

  return (
    <ol className="flex items-start" aria-label="Order progress">
      {STEPS.map(([key, label], index) => {
        const done = index <= currentIndex;
        const isLast = index === STEPS.length - 1;

        return (
          <li
            key={key}
            aria-current={index === currentIndex ? "step" : undefined}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? "bg-brand-600 text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`text-xs ${done ? "font-semibold text-slate-900" : "text-slate-500"}`}
              >
                {label}
              </span>
            </div>
            {!isLast && (
              <span
                className={`mx-2 mt-4 h-0.5 flex-1 ${
                  index < currentIndex ? "bg-brand-600" : "bg-slate-200"
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTimeline;
