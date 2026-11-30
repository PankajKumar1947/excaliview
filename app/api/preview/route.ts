import { NextRequest, NextResponse } from "next/server";
import { validateExcalidrawScene } from "@/lib/excalidraw/validate-scene";
import { fetchGitHubFile } from "@/lib/github/fetch-github-file";
import { parseGitHubUrl } from "@/lib/github/parse-github-url";
import { validatePreviewUrlInput } from "@/lib/validation/preview-schema";
import type { PreviewApiResponse } from "@/types/preview";

async function handlePreviewRequest(rawUrl: unknown): Promise<NextResponse<PreviewApiResponse>> {
  const inputValidation = validatePreviewUrlInput(rawUrl);
  if (!inputValidation.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_URL",
          message: inputValidation.message,
          hint: inputValidation.hint,
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const parsedResult = parseGitHubUrl(inputValidation.url);
  if (!parsedResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: parsedResult.code,
          message: parsedResult.message,
          hint: parsedResult.hint,
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const fetchResult = await fetchGitHubFile(parsedResult.parsed);
  if (!fetchResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: fetchResult.error,
      },
      { status: fetchResult.status }
    );
  }

  const sceneResult = validateExcalidrawScene(fetchResult.text);
  if (!sceneResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: sceneResult.error,
      },
      { status: 422 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      source: {
        owner: parsedResult.parsed.owner,
        repo: parsedResult.parsed.repo,
        ref: parsedResult.parsed.ref,
        path: parsedResult.parsed.path,
        fileName: parsedResult.parsed.fileName,
        url: parsedResult.parsed.sourceUrl,
        provider: fetchResult.provider,
      },
      scene: sceneResult.scene,
      warning: sceneResult.warning,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function GET(request: NextRequest) {
  const urlParam = request.nextUrl.searchParams.get("url");
  return handlePreviewRequest(urlParam);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<PreviewApiResponse>(
      {
        ok: false,
        error: {
          code: "INVALID_URL",
          message: "Invalid JSON request body.",
          hint: "Send a JSON body with a url field.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const urlValue =
    typeof body === "object" && body !== null && "url" in body
      ? (body as { url?: unknown }).url
      : undefined;

  return handlePreviewRequest(urlValue);
}
