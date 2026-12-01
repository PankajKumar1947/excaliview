import { PreviewWorkspace } from "@/components/preview/preview-workspace";
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: getSiteUrl(),
  description: SITE_DESCRIPTION,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Preview public GitHub .excalidraw files without downloading",
    "Supports github.com blob URLs and raw.githubusercontent.com URLs",
    "Read-only Excalidraw SDK rendering with zoom, pan, and fullscreen",
    "Embedded image rendering and synchronized light/dark themes",
    "Generate tiny shareable preview links",
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PreviewWorkspace />
    </>
  );
}
