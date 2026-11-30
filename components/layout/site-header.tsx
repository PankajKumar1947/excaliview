"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { ExcaliviewLogo } from "@/components/brand/excaliview-logo";
import { useTheme } from "@/components/theme-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  if (pathname?.startsWith("/s/")) {
    return null;
  }

  return (
    <header className="mx-auto w-full max-w-content px-4 sm:px-6">
      <div className="flex h-14 items-center justify-between border-b border-border">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-foreground transition-colors hover:text-brand focus-visible:rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ExcaliviewLogo className="h-7 w-7" />
          <span className="text-base font-semibold tracking-tight">
            Excaliview
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3 sm:gap-4"
        >
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted transition-colors hover:text-foreground focus-visible:rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            GitHub
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
