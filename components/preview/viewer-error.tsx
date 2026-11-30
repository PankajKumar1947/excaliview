import { AlertCircle, RotateCcw } from "lucide-react";
import type { PreviewErrorDetail } from "@/types/preview";

interface ViewerErrorProps {
  error: PreviewErrorDetail;
  onRetry?: () => void;
  onReset?: () => void;
}

export function ViewerError({ error, onRetry, onReset }: ViewerErrorProps) {
  return (
    <div
      role="alert"
      className="flex h-full min-h-[24rem] flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="w-full max-w-md rounded-panel border border-border bg-surface p-6 shadow-soft">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface-muted text-danger">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-foreground">
          {error.message}
        </h2>
        {error.hint && (
          <p className="mt-1.5 text-sm text-muted">{error.hint}</p>
        )}

        <div className="mt-5 flex items-center justify-center gap-2.5">
          {error.retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-9 items-center gap-1.5 rounded-control bg-brand px-4 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try again</span>
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-9 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
