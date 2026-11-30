import type { ParsedGitHubUrl, PreviewErrorCode } from "@/types/preview";
import {
  buildCanonicalGitHubBlobUrl,
  buildJsDelivrUrl,
  buildRawGitHubUrl,
} from "./build-raw-url";

export type ParseGitHubUrlResult =
  | { ok: true; parsed: ParsedGitHubUrl }
  | { ok: false; code: PreviewErrorCode; message: string; hint: string };

const ALLOWED_GITHUB_HOSTS = new Set([
  "github.com",
  "www.github.com",
  "raw.githubusercontent.com",
]);

function safeDecodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

function hasUnsafePathSegments(segments: string[]): boolean {
  return segments.some(
    (seg) => seg === "." || seg === ".." || seg.includes("\\") || seg.includes("\0")
  );
}

export function parseGitHubUrl(rawInput: string): ParseGitHubUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "Enter a GitHub URL to preview a diagram.",
      hint: "Paste a link like https://github.com/owner/repo/blob/main/diagram.excalidraw",
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "That doesn't look like a valid URL.",
      hint: "Make sure the URL starts with https:// and points to a public GitHub file.",
    };
  }

  if (url.protocol !== "https:") {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "Only HTTPS GitHub URLs are supported.",
      hint: "Change http:// to https:// and try again.",
    };
  }

  if (url.username || url.password || url.port) {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "URLs with custom ports or embedded credentials are not supported.",
      hint: "Use a standard public GitHub file URL.",
    };
  }

  const hostname = url.hostname.toLowerCase();
  if (!ALLOWED_GITHUB_HOSTS.has(hostname)) {
    return {
      ok: false,
      code: "UNSUPPORTED_HOST",
      message: `Unsupported host "${hostname}".`,
      hint: "Excaliview only supports public files on github.com or raw.githubusercontent.com.",
    };
  }

  const rawSegments = url.pathname.split("/").filter((s) => s.length > 0);
  const decodedSegments: string[] = [];
  for (const segment of rawSegments) {
    const decoded = safeDecodeSegment(segment);
    if (decoded === null) {
      return {
        ok: false,
        code: "INVALID_URL",
        message: "The URL contains invalid percent-encoding.",
        hint: "Copy the URL directly from your browser's address bar.",
      };
    }
    decodedSegments.push(decoded);
  }

  if (hasUnsafePathSegments(decodedSegments)) {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "The URL path contains invalid segments.",
      hint: "Use a direct link to a .excalidraw file.",
    };
  }

  let owner = "";
  let repo = "";
  let ref = "";
  let pathSegments: string[] = [];

  if (hostname === "raw.githubusercontent.com") {
    // Format: /{owner}/{repo}/{ref}/{...path}
    // Also handle /{owner}/{repo}/refs/heads/{branch}/{...path} or refs/tags/{tag}/{...path}
    if (decodedSegments.length < 4) {
      return {
        ok: false,
        code: "INVALID_URL",
        message: "This raw GitHub URL is incomplete.",
        hint: "Expected https://raw.githubusercontent.com/owner/repo/branch/path/to/file.excalidraw",
      };
    }

    owner = decodedSegments[0];
    repo = decodedSegments[1];

    if (
      decodedSegments[2] === "refs" &&
      (decodedSegments[3] === "heads" || decodedSegments[3] === "tags") &&
      decodedSegments.length >= 6
    ) {
      ref = decodedSegments[4];
      pathSegments = decodedSegments.slice(5);
    } else {
      ref = decodedSegments[2];
      pathSegments = decodedSegments.slice(3);
    }
  } else {
    // github.com/{owner}/{repo}/blob/{ref}/{...path} (or /raw/{ref}/{...path})
    if (decodedSegments.length < 5) {
      return {
        ok: false,
        code: "INVALID_URL",
        message: "This GitHub URL doesn't point to a specific file.",
        hint: "Open the .excalidraw file on GitHub and copy the full URL from your browser.",
      };
    }

    owner = decodedSegments[0];
    repo = decodedSegments[1];
    const mode = decodedSegments[2];

    if (mode !== "blob" && mode !== "raw") {
      return {
        ok: false,
        code: "INVALID_URL",
        message: "Unsupported GitHub link type.",
        hint: "Use a file URL containing /blob/ or a raw.githubusercontent.com link.",
      };
    }

    ref = decodedSegments[3];
    pathSegments = decodedSegments.slice(4);
  }

  const filePath = pathSegments.join("/");
  const fileName = pathSegments[pathSegments.length - 1] ?? "";

  if (!owner || !repo || !ref || !filePath) {
    return {
      ok: false,
      code: "INVALID_URL",
      message: "Could not extract repository, branch, and file path from the URL.",
      hint: "Check that the URL points to a specific file in a public repository.",
    };
  }

  if (!fileName.toLowerCase().endsWith(".excalidraw")) {
    return {
      ok: false,
      code: "NOT_EXCALIDRAW",
      message: "Only .excalidraw files are supported.",
      hint: "Make sure the GitHub URL ends with .excalidraw.",
    };
  }

  const parts = { owner, repo, ref, path: filePath };

  return {
    ok: true,
    parsed: {
      owner,
      repo,
      ref,
      path: filePath,
      fileName,
      sourceUrl: buildCanonicalGitHubBlobUrl(parts),
      rawUrl: buildRawGitHubUrl(parts),
      jsdelivrUrl: buildJsDelivrUrl(parts),
    },
  };
}
