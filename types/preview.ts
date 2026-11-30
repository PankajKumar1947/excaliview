export type PreviewErrorCode =
  | "INVALID_URL"
  | "UNSUPPORTED_HOST"
  | "NOT_EXCALIDRAW"
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "UPSTREAM_ERROR"
  | "TIMEOUT"
  | "FILE_TOO_LARGE"
  | "INVALID_JSON"
  | "INVALID_SCENE";

export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  ref: string;
  path: string;
  fileName: string;
  sourceUrl: string;
  rawUrl: string;
  jsdelivrUrl: string;
}

export interface ExcalidrawScenePayload {
  type: "excalidraw";
  version?: number;
  source?: string;
  elements: unknown[];
  appState?: Record<string, unknown>;
  files?: Record<string, unknown>;
}

export interface PreviewSourceMeta {
  owner: string;
  repo: string;
  ref: string;
  path: string;
  fileName: string;
  url: string;
  provider: "raw" | "jsdelivr";
}

export interface PreviewSuccessResponse {
  ok: true;
  source: PreviewSourceMeta;
  scene: ExcalidrawScenePayload;
  warning?: string;
}

export interface PreviewErrorDetail {
  code: PreviewErrorCode;
  message: string;
  hint?: string;
  retryable: boolean;
}

export interface PreviewErrorResponse {
  ok: false;
  error: PreviewErrorDetail;
}

export type PreviewApiResponse = PreviewSuccessResponse | PreviewErrorResponse;
