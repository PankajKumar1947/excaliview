export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export const SITE_NAME = "Excaliview";
export const SITE_TITLE =
  "Excaliview — Excalidraw Diagram Preview for GitHub";
export const SITE_DESCRIPTION =
  "Instant Excalidraw diagram preview for public GitHub repositories. Paste any GitHub .excalidraw link to preview diagrams in read-only mode with zoom, pan, dark mode, embedded images, and tiny shareable links.";
