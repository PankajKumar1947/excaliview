import { lookup } from "node:dns/promises";
import net from "node:net";
import type { ParsedGitHubUrl, PreviewErrorDetail } from "@/types/preview";

const ALLOWED_FETCH_HOSTS = new Set([
  "raw.githubusercontent.com",
  "cdn.jsdelivr.net",
]);

const REQUEST_TIMEOUT_MS = 8000;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_REDIRECTS = 2;

export type FetchGitHubFileResult =
  | { ok: true; text: string; provider: "raw" | "jsdelivr" }
  | { ok: false; status: number; error: PreviewErrorDetail };

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // private
    if (a === 192 && b === 168) return true; // private
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("::ffff:127.") ||
      normalized.startsWith("::ffff:10.") ||
      normalized.startsWith("::ffff:192.168.")
    ) {
      return true;
    }
    return false;
  }

  return true;
}

async function assertAllowedFetchUrl(rawUrl: string): Promise<URL> {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:" || url.port || url.username || url.password) {
    throw new Error("DISALLOWED_URL");
  }
  const hostname = url.hostname.toLowerCase();
  if (!ALLOWED_FETCH_HOSTS.has(hostname)) {
    throw new Error("DISALLOWED_HOST");
  }

  const records = await lookup(hostname, { all: true });
  if (records.length === 0 || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error("DISALLOWED_IP");
  }

  return url;
}

async function readResponseWithLimit(response: Response, maxBytes: number): Promise<string> {
  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (!Number.isNaN(declaredSize) && declaredSize > maxBytes) {
      throw new Error("FILE_TOO_LARGE");
    }
  }

  if (!response.body) {
    const text = await response.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) {
      throw new Error("FILE_TOO_LARGE");
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error("FILE_TOO_LARGE");
      }
      chunks.push(value);
    }
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8").decode(combined);
}

async function fetchFromProvider(
  initialUrl: string,
  provider: "raw" | "jsdelivr"
): Promise<FetchGitHubFileResult> {
  let currentUrl = initialUrl;

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
    try {
      await assertAllowedFetchUrl(currentUrl);
    } catch {
      return {
        ok: false,
        status: 400,
        error: {
          code: "UNSUPPORTED_HOST",
          message: "The resolved file URL is not allowed.",
          hint: "Only public GitHub and jsDelivr URLs are permitted.",
          retryable: false,
        },
      };
    }

    let response: Response;
    try {
      response = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          Accept: "application/json, text/plain, */*",
          "User-Agent": "Excaliview/0.1",
        },
      });
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");

      return {
        ok: false,
        status: isTimeout ? 504 : 502,
        error: isTimeout
          ? {
              code: "TIMEOUT",
              message: "The request to GitHub timed out.",
              hint: "GitHub took too long to respond. Try again in a moment.",
              retryable: true,
            }
          : {
              code: "UPSTREAM_ERROR",
              message: "Could not reach GitHub to fetch this diagram.",
              hint: "Check your connection or try again shortly.",
              retryable: true,
            },
      };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || redirectCount === MAX_REDIRECTS) {
        return {
          ok: false,
          status: 502,
          error: {
            code: "UPSTREAM_ERROR",
            message: "GitHub returned an unexpected redirect.",
            hint: "Copy the direct link to the file and try again.",
            retryable: false,
          },
        };
      }
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }

    if (response.status === 404) {
      return {
        ok: false,
        status: 404,
        error: {
          code: "NOT_FOUND",
          message: "Diagram file not found.",
          hint: "Check that the repository is public and the branch and file path are correct.",
          retryable: false,
        },
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        status: 403,
        error: {
          code: "FORBIDDEN",
          message: "This repository or file is not publicly accessible.",
          hint: "Excaliview only supports public GitHub repositories.",
          retryable: false,
        },
      };
    }

    if (response.status === 429 || response.status >= 500) {
      return {
        ok: false,
        status: response.status === 429 ? 429 : 502,
        error: {
          code: "UPSTREAM_ERROR",
          message:
            response.status === 429
              ? "The upstream file provider is rate-limiting requests."
              : "The upstream file provider is temporarily unavailable.",
          hint: "Wait a moment and try again.",
          retryable: true,
        },
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        status: 502,
        error: {
          code: "UPSTREAM_ERROR",
          message: "Failed to fetch the diagram from GitHub.",
          hint: "Verify the file link works in your browser and try again.",
          retryable: true,
        },
      };
    }

    try {
      const text = await readResponseWithLimit(response, MAX_RESPONSE_BYTES);
      return { ok: true, text, provider };
    } catch (err) {
      if (err instanceof Error && err.message === "FILE_TOO_LARGE") {
        return {
          ok: false,
          status: 413,
          error: {
            code: "FILE_TOO_LARGE",
            message: "This diagram exceeds the 5 MB file size limit.",
            hint: "Try a smaller diagram or reduce embedded image sizes.",
            retryable: false,
          },
        };
      }
      return {
        ok: false,
        status: 502,
        error: {
          code: "UPSTREAM_ERROR",
          message: "Failed while reading the diagram file.",
          hint: "Please try again.",
          retryable: true,
        },
      };
    }
  }

  return {
    ok: false,
    status: 502,
    error: {
      code: "UPSTREAM_ERROR",
      message: "Too many redirects from upstream provider.",
      retryable: false,
    },
  };
}

export async function fetchGitHubFile(
  parsed: ParsedGitHubUrl
): Promise<FetchGitHubFileResult> {
  const primary = await fetchFromProvider(parsed.rawUrl, "raw");
  if (primary.ok || !primary.error.retryable) {
    return primary;
  }

  const fallback = await fetchFromProvider(parsed.jsdelivrUrl, "jsdelivr");
  if (fallback.ok) {
    return fallback;
  }

  return primary;
}
