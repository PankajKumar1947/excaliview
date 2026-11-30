"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Link2, Share2 } from "lucide-react";
import { DiagramViewer } from "@/components/preview/diagram-viewer";
import { UrlForm } from "@/components/preview/url-form";
import { ViewerEmptyState } from "@/components/preview/viewer-empty-state";
import { ViewerError } from "@/components/preview/viewer-error";
import { ViewerLoading } from "@/components/preview/viewer-loading";
import type {
  ExcalidrawScenePayload,
  PreviewApiResponse,
  PreviewErrorDetail,
  PreviewSourceMeta,
} from "@/types/preview";

type ViewerState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "ready";
      source: PreviewSourceMeta;
      scene: ExcalidrawScenePayload;
      warning?: string;
    }
  | { status: "error"; error: PreviewErrorDetail };

interface PreviewWorkspaceProps {
  initialUrl?: string;
  preserveBrowserUrl?: boolean;
  initialShortPath?: string;
}

async function fetchDiagram(
  trimmedUrl: string,
  signal: AbortSignal,
  preserveBrowserUrl: boolean
): Promise<ViewerState> {
  try {
    const endpoint = `/api/preview?url=${encodeURIComponent(trimmedUrl)}`;
    const response = await fetch(endpoint, { method: "GET", signal });
    const payload = (await response.json()) as PreviewApiResponse;

    if (!payload.ok) {
      return { status: "error", error: payload.error };
    }

    if (!preserveBrowserUrl) {
      const nextShareUrl = new URL("/preview", window.location.origin);
      nextShareUrl.searchParams.set("url", payload.source.url);
      window.history.replaceState(
        null,
        "",
        nextShareUrl.pathname + nextShareUrl.search
      );
    }

    return {
      status: "ready",
      source: payload.source,
      scene: payload.scene,
      warning: payload.warning,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { status: "loading" };
    }
    return {
      status: "error",
      error: {
        code: "UPSTREAM_ERROR",
        message: "Could not load the diagram.",
        hint: "Check your network connection and try again.",
        retryable: true,
      },
    };
  }
}

export function PreviewWorkspace({
  initialUrl = "",
  preserveBrowserUrl = false,
  initialShortPath,
}: PreviewWorkspaceProps) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [state, setState] = useState<ViewerState>(
    initialUrl.trim() ? { status: "loading" } : { status: "idle" }
  );
  const lastSubmittedUrlRef = useRef(initialUrl);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadDiagram = useCallback(async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    lastSubmittedUrlRef.current = trimmed;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (!trimmed) {
      setState({
        status: "error",
        error: {
          code: "INVALID_URL",
          message: "Enter a GitHub URL to preview a diagram.",
          hint: "Paste a link like https://github.com/owner/repo/blob/main/diagram.excalidraw",
          retryable: false,
        },
      });
      return;
    }

    setState({ status: "loading" });
    const nextState = await fetchDiagram(trimmed, controller.signal, false);
    if (!controller.signal.aborted) {
      setState(nextState);
    }
  }, []);

  useEffect(() => {
    const trimmed = initialUrl.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    void fetchDiagram(trimmed, controller.signal, preserveBrowserUrl).then(
      (nextState) => {
        if (!controller.signal.aborted) {
          setState(nextState);
        }
      }
    );

    return () => {
      controller.abort();
    };
  }, [initialUrl, preserveBrowserUrl]);

  const handleSelectSample = useCallback(
    (sampleUrl: string) => {
      setUrlInput(sampleUrl);
      void loadDiagram(sampleUrl);
    },
    [loadDiagram]
  );

  const handleReset = useCallback(() => {
    abortControllerRef.current?.abort();
    setUrlInput("");
    setState({ status: "idle" });
    window.history.replaceState(null, "", "/");
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="space-y-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-2.5 py-1 text-sm font-medium text-muted">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-brand"
            />
            <span>Public GitHub · Read-only viewer</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            View Excalidraw diagrams instantly.
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Paste a public GitHub link to preview an Excalidraw file—no download
            or sign-in required.
          </p>
        </div>

        <UrlForm
          value={urlInput}
          onChange={setUrlInput}
          onSubmit={loadDiagram}
          isLoading={state.status === "loading"}
        />
      </section>

      <section
        aria-label="Diagram viewer"
        className="flex flex-1 flex-col overflow-hidden rounded-card border border-border bg-viewer-background shadow-soft"
      >
        {state.status === "idle" && (
          <ViewerEmptyState onSelectSample={handleSelectSample} />
        )}
        {state.status === "loading" && <ViewerLoading />}
        {state.status === "error" && (
          <ViewerError
            error={state.error}
            onRetry={() => void loadDiagram(lastSubmittedUrlRef.current)}
            onReset={handleReset}
          />
        )}
        {state.status === "ready" && (
          <DiagramViewer
            scene={state.scene}
            source={state.source}
            warning={state.warning}
            initialShortPath={initialShortPath}
          />
        )}
      </section>

      {state.status === "idle" && (
        <section
          aria-label="Key capabilities"
          className="grid overflow-hidden rounded-panel border border-border bg-surface divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <div className="flex flex-col gap-3 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface-muted text-brand">
                <Link2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-sm text-subtle">01</span>
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Direct GitHub links
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Paste any public blob or raw GitHub URL. Files are fetched
                directly with automatic CDN fallback.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface-muted text-brand">
                <Eye className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-sm text-subtle">02</span>
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Official SDK viewer
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Read-only Excalidraw rendering with zoom, pan, fit-to-screen,
                fullscreen, and synced light or dark themes.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface-muted text-brand">
                <Share2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-sm text-subtle">03</span>
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Shareable previews
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Copy a clean preview link anytime. Diagrams are never stored on
                our servers.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
