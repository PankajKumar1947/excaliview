"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  BinaryFileData,
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
} from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import { useTheme } from "@/components/theme-provider";
import { ViewerToolbar } from "@/components/preview/viewer-toolbar";
import type { ExcalidrawScenePayload, PreviewSourceMeta } from "@/types/preview";

const Excalidraw = dynamic(
  () => import("@excalidraw/excalidraw").then((mod) => mod.Excalidraw),
  { ssr: false }
);

interface DiagramViewerProps {
  scene: ExcalidrawScenePayload;
  source: PreviewSourceMeta;
  warning?: string;
}

const ZOOM_STEP = 0.2;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;

export function DiagramViewer({ scene, source, warning }: DiagramViewerProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);

  const [apiReady, setApiReady] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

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
      api.scrollToContent(undefined, { fitToContent: true });
      const currentZoom = api.getAppState().zoom?.value ?? 1;
      setZoomPercent(Math.round(currentZoom * 100));
    });

    return () => cancelAnimationFrame(frameId);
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

  const setZoom = useCallback((nextZoom: number) => {
    const api = apiRef.current;
    if (!api) return;
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    api.updateScene({
      appState: {
        zoom: { value: clamped as never },
      },
    });
    setZoomPercent(Math.round(clamped * 100));
  }, []);

  const handleZoomIn = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const current = api.getAppState().zoom?.value ?? 1;
    setZoom(Math.round((current + ZOOM_STEP) * 100) / 100);
  }, [setZoom]);

  const handleZoomOut = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const current = api.getAppState().zoom?.value ?? 1;
    setZoom(Math.round((current - ZOOM_STEP) * 100) / 100);
  }, [setZoom]);

  const handleZoomReset = useCallback(() => {
    setZoom(1);
  }, [setZoom]);

  const handleFitToScreen = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    api.scrollToContent(undefined, { fitToContent: true });
    requestAnimationFrame(() => {
      const current = api.getAppState().zoom?.value ?? 1;
      setZoomPercent(Math.round(current * 100));
    });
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
    const shareUrl = new URL("/preview", window.location.origin);
    shareUrl.searchParams.set("url", source.url);
    await navigator.clipboard.writeText(shareUrl.toString());
    setCopiedShareUrl(true);
    window.setTimeout(() => setCopiedShareUrl(false), 2000);
  }, [source.url]);

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-[34rem] flex-col overflow-hidden bg-viewer-background"
    >
      <ViewerToolbar
        source={source}
        zoomPercent={zoomPercent}
        isFullscreen={isFullscreen}
        copiedShareUrl={copiedShareUrl}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        onZoomIn={handleZoomIn}
        onFitToScreen={handleFitToScreen}
        onToggleFullscreen={handleToggleFullscreen}
        onCopyShareUrl={handleCopyShareUrl}
      />

      {warning && (
        <div className="border-b border-border bg-surface-muted px-4 py-2 text-xs text-warning">
          {warning}
        </div>
      )}

      <div className="relative flex-1 min-h-[30rem]">
        <Excalidraw
          key={source.url}
          excalidrawAPI={handleExcalidrawApi}
          initialData={initialData}
          viewModeEnabled={true}
          zenModeEnabled={true}
          theme={theme}
          aiEnabled={false}
          onScrollChange={(_scrollX, _scrollY, zoom) => {
            if (zoom?.value) {
              setZoomPercent(Math.round(zoom.value * 100));
            }
          }}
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
  );
}
