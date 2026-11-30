"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
}

async function fetchDiagram(
  trimmedUrl: string,
  signal: AbortSignal
): Promise<ViewerState> {
  try {
    const endpoint = `/api/preview?url=${encodeURIComponent(trimmedUrl)}`;
    const response = await fetch(endpoint, { method: "GET", signal });
    const payload = (await response.json()) as PreviewApiResponse;

    if (!payload.ok) {
      return { status: "error", error: payload.error };
    }

    const nextShareUrl = new URL("/preview", window.location.origin);
    nextShareUrl.searchParams.set("url", payload.source.url);
    window.history.replaceState(
      null,
      "",
      nextShareUrl.pathname + nextShareUrl.search
    );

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

export function PreviewWorkspace({ initialUrl = "" }: PreviewWorkspaceProps) {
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
    const nextState = await fetchDiagram(trimmed, controller.signal);
    if (!controller.signal.aborted) {
      setState(nextState);
    }
  }, []);

  useEffect(() => {
    const trimmed = initialUrl.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    void fetchDiagram(trimmed, controller.signal).then((nextState) => {
      if (!controller.signal.aborted) {
        setState(nextState);
      }
    });

    return () => {
      controller.abort();
    };
  }, [initialUrl]);

  const handleReset = useCallback(() => {
    abortControllerRef.current?.abort();
    setUrlInput("");
    setState({ status: "idle" });
    window.history.replaceState(null, "", "/");
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            View Excalidraw diagrams instantly.
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Paste a public GitHub link to preview an Excalidraw file—no download
            required.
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
        {state.status === "idle" && <ViewerEmptyState />}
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
          />
        )}
      </section>
    </div>
  );
}
