import { ImageResponse } from "next/og";
import { site } from "@/data/portfolio";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Dynamically generated social share card (flexbox only - see next/og). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          backgroundImage:
            "radial-gradient(1000px circle at 15% 0%, rgba(169 200 255,0.25), transparent 55%)",
          padding: "80px",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", color: "#a9c8ff", fontSize: 30 }}>
          ~/{site.handle}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              color: "#a9c8ff",
              fontSize: 28,
              marginBottom: 12,
            }}
          >
            {"// portfolio"}
          </div>
          <div
            style={{
              display: "flex",
              color: "#f5f5f5",
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            {site.name}
          </div>
          <div style={{ display: "flex", color: "#b0b0b0", fontSize: 40 }}>
            <span style={{ color: "#8c8c8c", marginRight: 14 }}>&gt;</span>
            {site.role}
          </div>
          <div style={{ display: "flex", color: "#8c8c8c", fontSize: 30, marginTop: 10 }}>
            {site.stack}
          </div>
        </div>

        <div style={{ display: "flex", color: "#8c8c8c", fontSize: 26 }}>
          {new URL(site.url).host}
        </div>
      </div>
    ),
    { ...size },
  );
}
