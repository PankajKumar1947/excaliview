"use client";

import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname?.startsWith("/s/")) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-background py-5">
      <div className="mx-auto flex w-full max-w-content flex-col items-start justify-between gap-2 px-4 text-sm text-muted sm:flex-row sm:items-center sm:px-6">
        <p>
          Excaliview is an independent read-only viewer and is not affiliated
          with Excalidraw.
        </p>
        <p>
          Previews fetch directly from public GitHub repositories and depend on
          the source file remaining available.
        </p>
      </div>
    </footer>
  );
}
