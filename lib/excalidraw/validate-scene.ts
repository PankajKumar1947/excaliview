import type { ExcalidrawScenePayload, PreviewErrorDetail } from "@/types/preview";

export type ValidateSceneResult =
  | { ok: true; scene: ExcalidrawScenePayload; warning?: string }
  | { ok: false; error: PreviewErrorDetail };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateExcalidrawScene(rawText: string): ValidateSceneResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: {
        code: "INVALID_JSON",
        message: "The file does not contain valid JSON.",
        hint: "Verify that the file in GitHub is an uncorrupted .excalidraw JSON file.",
        retryable: false,
      },
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: {
        code: "INVALID_SCENE",
        message: "This file is not a valid Excalidraw diagram.",
        hint: "Expected a JSON object with an Excalidraw scene structure.",
        retryable: false,
      },
    };
  }

  if (parsed.type !== "excalidraw" || !Array.isArray(parsed.elements)) {
    return {
      ok: false,
      error: {
        code: "INVALID_SCENE",
        message: "This file is not a valid Excalidraw scene.",
        hint: "A valid .excalidraw file must include type \"excalidraw\" and an elements array.",
        retryable: false,
      },
    };
  }

  const appState = isPlainObject(parsed.appState) ? parsed.appState : undefined;

  let files: Record<string, unknown> | undefined;
  let warning: string | undefined;

  if (parsed.files !== undefined) {
    if (!isPlainObject(parsed.files)) {
      warning = "Embedded file metadata in this diagram had an unexpected format and was skipped.";
    } else {
      const validFiles: Record<string, unknown> = {};
      let skippedCount = 0;

      for (const [fileId, fileEntry] of Object.entries(parsed.files)) {
        if (
          isPlainObject(fileEntry) &&
          typeof fileEntry.dataURL === "string" &&
          fileEntry.dataURL.startsWith("data:")
        ) {
          validFiles[fileId] = fileEntry;
        } else {
          skippedCount += 1;
        }
      }

      files = validFiles;
      if (skippedCount > 0) {
        warning = `${skippedCount} embedded asset${skippedCount === 1 ? " was" : "s were"} unavailable or in an unsupported format.`;
      }
    }
  }

  return {
    ok: true,
    scene: {
      type: "excalidraw",
      version: typeof parsed.version === "number" ? parsed.version : undefined,
      source: typeof parsed.source === "string" ? parsed.source : undefined,
      elements: parsed.elements,
      appState,
      files,
    },
    warning,
  };
}
