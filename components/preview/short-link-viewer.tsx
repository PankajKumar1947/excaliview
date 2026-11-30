"use client";

import { useCallback, useEffect, useState } from "react";
import { DiagramViewer } from "@/components/preview/diagram-viewer";
import { ViewerError } from "@/components/preview/viewer-error";
import { ViewerLoading } from "@/components/preview/viewer-loading";
import type {
  ExcalidrawScenePayload,
  PreviewApiResponse,
  PreviewErrorDetail,
  PreviewSourceMeta,
} from "@/types/preview";

type ShortViewerState =
  | { status: "loading" }
  | {
      status: "ready";
      source: PreviewSourceMeta;
      scene: ExcalidrawScenePayload;
      warning?: string;
    }
  | { status: "error"; error: PreviewErrorDetail };

interface ShortLinkViewerProps {
  sourceUrl: string;
  shortPath: string;
}

async function fetchDiagram(
  sourceUrl: string,
  signal: AbortSignal
): Promise<ShortViewerState> {
  try {
    const endpoint = `/api/preview?url=${encodeURIComponent(sourceUrl)}`;
    const response = await fetch(endpoint, { method: "GET", signal });
    const payload = (await response.json()) as PreviewApiResponse;

    if (!payload.ok) {
      return { status: "error", error: payload.error };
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

export function ShortLinkViewer({
  sourceUrl,
  shortPath,
}: ShortLinkViewerProps) {
  const [state, setState] = useState<ShortViewerState>({ status: "loading" });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void fetchDiagram(sourceUrl, controller.signal).then((nextState) => {
      if (!controller.signal.aborted) {
        setState(nextState);
      }
    });

    return () => {
      controller.abort();
    };
  }, [sourceUrl, retryCount]);

  const handleRetry = useCallback(() => {
    setState({ status: "loading" });
    setRetryCount((count) => count + 1);
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-viewer-background">
      {state.status === "loading" && <ViewerLoading />}
      {state.status === "error" && (
        <ViewerError error={state.error} onRetry={handleRetry} />
      )}
      {state.status === "ready" && (
        <DiagramViewer
          scene={state.scene}
          source={state.source}
          warning={state.warning}
          initialShortPath={shortPath}
        />
      )}
    </div>
  );
}
