import type { Metadata } from "next";
import { Suspense } from "react";
import { PreviewWorkspace } from "@/components/preview/preview-workspace";
import { ViewerLoading } from "@/components/preview/viewer-loading";

export const metadata: Metadata = {
  title: "Diagram Preview",
  robots: {
    index: false,
    follow: true,
  },
};

interface PreviewPageProps {
  searchParams: Promise<{ url?: string | string[] }>;
}

async function PreviewPageContent({ searchParams }: PreviewPageProps) {
  const params = await searchParams;
  const rawUrl = Array.isArray(params.url) ? params.url[0] : params.url;

  return <PreviewWorkspace initialUrl={rawUrl ?? ""} />;
}

export default function PreviewPage({ searchParams }: PreviewPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-content flex-1 flex-col px-4 py-8 sm:px-6">
          <div className="flex flex-1 flex-col overflow-hidden rounded-card border border-border bg-viewer-background shadow-soft">
            <ViewerLoading />
          </div>
        </div>
      }
    >
      <PreviewPageContent searchParams={searchParams} />
    </Suspense>
  );
}
