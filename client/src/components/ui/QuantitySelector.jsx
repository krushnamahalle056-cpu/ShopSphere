import { Minus, Plus } from "lucide-react";

const stepButton =
  "flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

const QuantitySelector = ({
  value,
  min = 1,
  max = 10,
  onChange,
  disabled = false,
}) => (
  <div
    role="group"
    aria-label="Quantity"
    className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white"
  >
    <button
      type="button"
      onClick={() => onChange(value - 1)}
      disabled={disabled || value <= min}
      aria-label="Decrease quantity"
      className={stepButton}
    >
      <Minus className="h-4 w-4" aria-hidden="true" />
    </button>
    <span className="w-10 text-center text-sm font-semibold" aria-live="polite">
      {value}
    </span>
    <button
      type="button"
      onClick={() => onChange(value + 1)}
      disabled={disabled || value >= max}
      aria-label="Increase quantity"
      className={stepButton}
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
);

export default QuantitySelector;
