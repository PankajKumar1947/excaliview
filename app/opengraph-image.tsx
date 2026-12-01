import { ImageResponse } from "next/og";

export const alt = "Excaliview — Excalidraw Diagram Preview for GitHub";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf9f7",
          padding: "72px",
          color: "#24232b",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#ffffff",
              border: "2px solid #d5d1cd",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "6px",
                border: "3px solid #7057e8",
                backgroundColor: "rgba(112, 87, 232, 0.14)",
              }}
            />
          </div>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            Excaliview
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "920px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            View GitHub Excalidraw diagrams instantly.
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#777580",
            }}
          >
            Paste any public GitHub .excalidraw link to preview in read-only mode
            and share a tiny link.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "22px",
            color: "#7057e8",
            fontWeight: 600,
          }}
        >
          <span>No download</span>
          <span style={{ color: "#d5d1cd" }}>•</span>
          <span>No sign-in</span>
          <span style={{ color: "#d5d1cd" }}>•</span>
          <span>Tiny /s/ share links</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
