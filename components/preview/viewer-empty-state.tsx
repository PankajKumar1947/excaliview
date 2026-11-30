import { FileCode2 } from "lucide-react";

export function ViewerEmptyState() {
  return (
    <div className="flex h-full min-h-[24rem] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-panel border border-border bg-surface text-muted">
        <FileCode2 className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-base font-medium text-foreground">
        No diagram loaded
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted">
        Paste a public GitHub link to a{" "}
        <span className="font-mono text-foreground">.excalidraw</span> file
        above to render it in read-only mode.
      </p>
    </div>
  );
}
