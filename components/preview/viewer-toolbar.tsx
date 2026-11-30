"use client";

import {
  Check,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Scan,
  Share2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { PreviewSourceMeta } from "@/types/preview";

interface ViewerToolbarProps {
  source: PreviewSourceMeta;
  zoomPercent: number;
  isFullscreen: boolean;
  copiedShareUrl: boolean;
  isShortening: boolean;
  shortPath?: string;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onZoomIn: () => void;
  onFitToScreen: () => void;
  onToggleFullscreen: () => void;
  onCopyShareUrl: () => void;
}

export function ViewerToolbar({
  source,
  zoomPercent,
  isFullscreen,
  copiedShareUrl,
  isShortening,
  shortPath,
  onZoomOut,
  onZoomReset,
  onZoomIn,
  onFitToScreen,
  onToggleFullscreen,
  onCopyShareUrl,
}: ViewerToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2 sm:px-4">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="truncate font-mono font-medium text-foreground">
          {source.owner}/{source.repo}
        </span>
        <span className="text-subtle" aria-hidden="true">
          /
        </span>
        <span
          className="truncate font-mono text-muted"
          title={source.path}
        >
          {source.fileName}
        </span>
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open source file on GitHub"
          title="Open source file on GitHub"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-control text-subtle transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div
        role="toolbar"
        aria-label="Diagram viewer controls"
        className="flex items-center gap-1"
      >
        {shortPath && (
          <span
            title={`Tiny URL: ${shortPath}`}
            className="hidden rounded-control border border-border bg-surface-muted/60 px-2 py-1 font-mono text-sm text-muted md:inline-block"
          >
            {shortPath}
          </span>
        )}

        <button
          type="button"
          onClick={onCopyShareUrl}
          disabled={isShortening}
          aria-label={
            copiedShareUrl ? "Tiny link copied" : "Copy tiny shareable link"
          }
          title={
            copiedShareUrl ? "Tiny link copied" : "Copy tiny shareable link"
          }
          className="mr-1 inline-flex h-8 items-center gap-1.5 rounded-control border border-border bg-surface px-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isShortening ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden="true" />
              <span className="hidden sm:inline">Shortening...</span>
            </>
          ) : copiedShareUrl ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              <span className="hidden sm:inline">Share</span>
            </>
          )}
        </button>

        <div className="flex items-center rounded-control border border-border bg-surface-muted/60 p-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            title="Zoom out"
            className="inline-flex h-7 w-7 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onZoomReset}
            aria-label="Reset zoom to 100%"
            title="Reset zoom to 100%"
            className="inline-flex h-7 min-w-[3.25rem] items-center justify-center rounded-control px-1.5 font-mono text-sm text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus"
          >
            {zoomPercent}%
          </button>

          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            title="Zoom in"
            className="inline-flex h-7 w-7 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onFitToScreen}
          aria-label="Fit diagram to screen"
          title="Fit diagram to screen"
          className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Scan className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
