"use client";

import { ArrowRight, Link2, X } from "lucide-react";

interface UrlFormProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

const EXAMPLE_GITHUB_URL =
  "https://github.com/github/awesome-copilot/blob/main/skills/excalidraw-diagram-generator/templates/flowchart-template.excalidraw";

export function UrlForm({
  value,
  onChange,
  onSubmit,
  isLoading,
}: UrlFormProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(value);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="github-url-input" className="sr-only">
            Public GitHub .excalidraw URL
          </label>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-subtle"
          >
            <Link2 className="h-4 w-4" />
          </span>
          <input
            id="github-url-input"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://github.com/owner/repo/blob/main/diagram.excalidraw"
            className="h-11 w-full rounded-control border border-border bg-surface pr-9 pl-10 font-mono text-sm text-foreground placeholder:text-subtle transition-colors hover:border-border-strong focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          {value.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Clear URL"
              className="absolute inset-y-0 right-2 my-auto inline-flex h-7 w-7 items-center justify-center rounded-control text-subtle transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-brand px-5 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isLoading ? "Loading..." : "Preview diagram"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="text-xs text-muted">
        Supports public{" "}
        <span className="font-mono text-foreground">github.com</span>{" "}
        <span className="font-mono text-subtle">/blob/</span> and{" "}
        <span className="font-mono text-foreground">
          raw.githubusercontent.com
        </span>{" "}
        links to <span className="font-mono text-foreground">.excalidraw</span>{" "}
        files.{" "}
        <button
          type="button"
          onClick={() => {
            onChange(EXAMPLE_GITHUB_URL);
          }}
          className="text-brand underline decoration-border-strong underline-offset-2 transition-colors hover:text-brand-hover focus-visible:rounded-control focus-visible:outline-2 focus-visible:outline-focus"
        >
          Fill example format
        </button>
      </p>
    </form>
  );
}
