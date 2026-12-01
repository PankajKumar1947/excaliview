import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { ShortLinkViewer } from "@/components/preview/short-link-viewer";
import { ViewerLoading } from "@/components/preview/viewer-loading";
import { getShortLinkByCode } from "@/lib/db/short-links";

export const metadata: Metadata = {
  title: "Shared Diagram",
  robots: {
    index: false,
    follow: false,
  },
};

interface ShortLinkPageProps {
  params: Promise<{ code: string }>;
}

async function ShortLinkContent({ params }: ShortLinkPageProps) {
  await connection();
  const { code } = await params;

  let link: Awaited<ReturnType<typeof getShortLinkByCode>> = null;
  let dbError = false;

  try {
    link = await getShortLinkByCode(code);
  } catch {
    dbError = true;
  }

  if (!link) {
    return (
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-md rounded-panel border border-border bg-surface p-6 text-center shadow-soft">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface-muted text-danger">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-base font-semibold text-foreground">
            {dbError ? "Short link service unavailable" : "Short link not found"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {dbError
              ? "Could not connect to MongoDB to resolve this short link."
              : "This tiny link doesn't exist or may have been removed."}
          </p>
          <div className="mt-5">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-control bg-brand px-4 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Excaliview</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ShortLinkViewer
      sourceUrl={link.sourceUrl}
      shortPath={`/s/${link.code}`}
    />
  );
}

export default function ShortLinkPage({ params }: ShortLinkPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full flex-col bg-viewer-background">
          <ViewerLoading />
        </div>
      }
    >
      <ShortLinkContent params={params} />
    </Suspense>
  );
}
