import { ArrowUpRight } from "lucide-react";
import { ExcaliviewLogo } from "@/components/brand/excaliview-logo";

interface SampleDiagram {
  label: string;
  url: string;
}

const SAMPLE_DIAGRAMS: SampleDiagram[] = [
  {
    label: "Flowchart template",
    url: "https://github.com/github/awesome-copilot/blob/main/skills/excalidraw-diagram-generator/templates/flowchart-template.excalidraw",
  },
  {
    label: "Class diagram template",
    url: "https://github.com/github/awesome-copilot/blob/main/skills/excalidraw-diagram-generator/templates/class-diagram-template.excalidraw",
  },
];

interface ViewerEmptyStateProps {
  onSelectSample?: (url: string) => void;
}

export function ViewerEmptyState({ onSelectSample }: ViewerEmptyStateProps) {
  return (
    <div className="bg-canvas-dots flex h-full min-h-[24rem] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-md rounded-panel border border-border bg-surface/95 px-6 py-7 shadow-soft backdrop-blur-xs">
        <div className="mx-auto mb-4 flex justify-center">
          <ExcaliviewLogo className="h-10 w-10" />
        </div>
        <h2 className="text-base font-semibold text-foreground">
          Paste a GitHub link to preview
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Drop any public{" "}
          <span className="font-mono text-foreground">.excalidraw</span> file
          URL above to inspect it in read-only mode.
        </p>

        {onSelectSample && (
          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2.5 text-sm font-medium text-subtle">
              Or try a sample diagram
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SAMPLE_DIAGRAMS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => onSelectSample(sample.url)}
                  className="inline-flex h-8 items-center gap-1 rounded-control border border-border bg-surface-muted/60 px-3 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span>{sample.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
