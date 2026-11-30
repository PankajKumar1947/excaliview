import { NextRequest, NextResponse } from "next/server";
import { MongoConfigError } from "@/lib/db/mongodb";
import { createOrGetShortLink } from "@/lib/db/short-links";
import { parseGitHubUrl } from "@/lib/github/parse-github-url";
import { validatePreviewUrlInput } from "@/lib/validation/preview-schema";

export type ShortenApiResponse =
  | {
      ok: true;
      code: string;
      shortPath: string;
      sourceUrl: string;
    }
  | {
      ok: false;
      error: {
        message: string;
        hint?: string;
      };
    };

export async function POST(
  request: NextRequest
): Promise<NextResponse<ShortenApiResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          message: "Invalid JSON request body.",
          hint: "Send a JSON object with a url field.",
        },
      },
      { status: 400 }
    );
  }

  const rawUrl =
    typeof body === "object" && body !== null && "url" in body
      ? (body as { url?: unknown }).url
      : undefined;

  const inputValidation = validatePreviewUrlInput(rawUrl);
  if (!inputValidation.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          message: inputValidation.message,
          hint: inputValidation.hint,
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
          message: parsedResult.message,
          hint: parsedResult.hint,
        },
      },
      { status: 400 }
    );
  }

  try {
    const doc = await createOrGetShortLink(parsedResult.parsed);
    return NextResponse.json(
      {
        ok: true,
        code: doc.code,
        shortPath: `/s/${doc.code}`,
        sourceUrl: doc.sourceUrl,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof MongoConfigError) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            message: "Short link service is not configured.",
            hint: "Set MONGODB_URI in your environment to enable tiny URLs.",
          },
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: {
          message: "Could not create a short link right now.",
          hint: "Check your MongoDB connection and try again.",
        },
      },
      { status: 503 }
    );
  }
}
