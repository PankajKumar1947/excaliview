import { Loader2 } from "lucide-react";

export function ViewerLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full min-h-[24rem] flex-col items-center justify-center gap-3 px-6 py-16 text-center"
    >
      <Loader2
        className="h-6 w-6 animate-spin text-brand"
        aria-hidden="true"
      />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          Fetching and validating diagram...
        </p>
        <p className="text-xs text-muted">
          Resolving public GitHub file and checking scene structure.
        </p>
      </div>
    </div>
  );
}
