"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Maximize2, Minimize2, Share2 } from "lucide-react";
import type {
  BinaryFileData,
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
} from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import type { ShortenApiResponse } from "@/app/api/shorten/route";
import { useTheme } from "@/components/theme-provider";
import type { ExcalidrawScenePayload, PreviewSourceMeta } from "@/types/preview";

const Excalidraw = dynamic(
  () => import("@excalidraw/excalidraw").then((mod) => mod.Excalidraw),
  { ssr: false }
);

interface DiagramViewerProps {
  scene: ExcalidrawScenePayload;
  source: PreviewSourceMeta;
  warning?: string;
  initialShortPath?: string;
}

export function DiagramViewer({
  scene,
  source,
  warning,
  initialShortPath,
}: DiagramViewerProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);

  const [apiReady, setApiReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [shortPath, setShortPath] = useState<string | undefined>(
    initialShortPath
  );

  const initialData = useMemo<ExcalidrawInitialDataState>(() => {
    const viewBackgroundColor =
      typeof scene.appState?.viewBackgroundColor === "string"
        ? scene.appState.viewBackgroundColor
        : undefined;

    return {
      elements: scene.elements as ExcalidrawInitialDataState["elements"],
      appState: {
        ...(viewBackgroundColor ? { viewBackgroundColor } : {}),
        viewModeEnabled: true,
        zenModeEnabled: true,
        theme,
      },
      files: scene.files as ExcalidrawInitialDataState["files"],
      scrollToContent: true,
    };
  }, [scene, theme]);

  const handleExcalidrawApi = useCallback((api: ExcalidrawImperativeAPI) => {
    apiRef.current = api;
    setApiReady(true);
  }, []);

  useEffect(() => {
    const api = apiRef.current;
    if (!api || !apiReady) return;

    if (scene.files) {
      const fileList = Object.values(scene.files) as BinaryFileData[];
      if (fileList.length > 0) {
        api.addFiles(fileList);
      }
    }

    const frameId = requestAnimationFrame(() => {
      api.refresh();
      api.scrollToContent(undefined, { fitToContent: true });
    });

    const timerId = window.setTimeout(() => {
      api.refresh();
      api.scrollToContent(undefined, { fitToContent: true });
    }, 100);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
    };
  }, [apiReady, scene]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api || !apiReady) return;
    api.updateScene({
      appState: {
        theme,
        viewModeEnabled: true,
        zenModeEnabled: true,
      },
    });
  }, [apiReady, theme]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  }, []);

  const handleCopyShareUrl = useCallback(async () => {
    if (shortPath) {
      await navigator.clipboard.writeText(
        `${window.location.origin}${shortPath}`
      );
      setCopiedShareUrl(true);
      window.setTimeout(() => setCopiedShareUrl(false), 2000);
      return;
    }

    setIsShortening(true);
    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: source.url }),
      });
      const payload = (await res.json()) as ShortenApiResponse;

      if (payload.ok) {
        setShortPath(payload.shortPath);
        window.history.replaceState(null, "", payload.shortPath);
        await navigator.clipboard.writeText(
          `${window.location.origin}${payload.shortPath}`
        );
        setCopiedShareUrl(true);
        window.setTimeout(() => setCopiedShareUrl(false), 2000);
        return;
      }
    } catch {
      // Fall back to standard preview URL if shorten endpoint is unavailable
    } finally {
      setIsShortening(false);
    }

    const fallbackUrl = new URL("/preview", window.location.origin);
    fallbackUrl.searchParams.set("url", source.url);
    await navigator.clipboard.writeText(fallbackUrl.toString());
    setCopiedShareUrl(true);
    window.setTimeout(() => setCopiedShareUrl(false), 2000);
  }, [shortPath, source.url]);

  const renderTopRightUI = useCallback(
    () => (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopyShareUrl}
          disabled={isShortening}
          aria-label={
            copiedShareUrl ? "Tiny link copied" : "Copy tiny shareable link"
          }
          title={
            copiedShareUrl
              ? "Tiny link copied"
              : shortPath
                ? `Copy tiny link (${shortPath})`
                : "Copy tiny shareable link"
          }
          className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isShortening ? (
            <Loader2
              className="h-4 w-4 animate-spin text-brand"
              aria-hidden="true"
            />
          ) : copiedShareUrl ? (
            <Check className="h-4 w-4 text-success" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    ),
    [
      copiedShareUrl,
      handleCopyShareUrl,
      handleToggleFullscreen,
      isFullscreen,
      isShortening,
      shortPath,
    ]
  );

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-[36rem] w-full flex-1 flex-col overflow-hidden bg-viewer-background"
    >
      {warning && (
        <div className="border-b border-border bg-surface-muted px-4 py-2 text-sm text-warning">
          {warning}
        </div>
      )}

      <div className="relative flex-1 min-h-[36rem] w-full">
        <div className="absolute top-4 right-4 z-20">
          {renderTopRightUI()}
        </div>
        <div className="absolute inset-0">
          <Excalidraw
            key={source.url}
            excalidrawAPI={handleExcalidrawApi}
            initialData={initialData}
            viewModeEnabled={true}
            zenModeEnabled={true}
            theme={theme}
            aiEnabled={false}
            UIOptions={{
              canvasActions: {
                changeViewBackgroundColor: false,
                clearCanvas: false,
                export: false,
                loadScene: false,
                saveToActiveFile: false,
                toggleTheme: false,
                saveAsImage: false,
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
