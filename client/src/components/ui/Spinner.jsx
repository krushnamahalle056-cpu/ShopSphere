import { Loader2 } from "lucide-react";

const Spinner = ({ label = "Loading" }) => (
  <div
    role="status"
    className="flex items-center justify-center py-20 text-brand-600"
  >
    <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
    <span className="sr-only">{label}</span>
  </div>
);

export default Spinner;
