import { AlertCircle } from "lucide-react";
import Button from "./Button.jsx";

const ErrorState = ({ message = "Something went wrong.", onRetry }) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center"
  >
    <AlertCircle className="h-8 w-8 text-red-500" aria-hidden="true" />
    <p className="max-w-md text-sm text-red-700">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

export default ErrorState;
