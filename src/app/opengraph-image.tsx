import { ImageResponse } from "next/og";

/**
 * The picture shown when a link to Beam is shared: the lamp, its beam, and
 * the headline, in the night theme's colours.
 */
export const alt = "Beam: a page for each day, and an assistant that reads it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAGE = "#0f0e0c";
const TEXT = "#f4ecdc";
const MUTED = "#b9ae9c";
const AMBER = "#ffc247";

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
          backgroundColor: PAGE,
          padding: "72px 80px",
          position: "relative",
        }}
      >
        {/* the lamp and its beam, top right */}
        <svg
          width="520"
          height="630"
          viewBox="0 0 420 520"
          style={{ position: "absolute", right: 40, top: 0 }}
        >
          <path
            d="M230.7 62.4 297.5 106.4 262 520H-60Z"
            fill={AMBER}
            fillOpacity="0.16"
          />
          <circle cx="262" cy="87" r="12" fill={AMBER} />
          <path
            d="M374 160 388 88 300 40"
            fill="none"
            stroke={TEXT}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M342 165h64" stroke={TEXT} strokeWidth="9" strokeLinecap="round" />
          <path
            d="M286 29.4 306 42.6 297.5 106.4 230.7 62.4Z"
            fill={TEXT}
            stroke={TEXT}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </svg>

        <div style={{ display: "flex", fontSize: 40, color: TEXT, fontWeight: 600 }}>
          Beam
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 76,
              lineHeight: 1.08,
              color: TEXT,
              letterSpacing: "-0.02em",
            }}
          >
            <span>A page for each day,</span>
            <span>and an assistant</span>
            <div style={{ display: "flex", alignItems: "center" }}>
              <span>that&nbsp;</span>
              <span
                style={{
                  backgroundColor: AMBER,
                  color: "#231703",
                  padding: "0 18px 6px",
                  borderRadius: 8,
                }}
              >
                reads it
              </span>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 30, color: MUTED }}>
            Today&apos;s note, today&apos;s todos, on one page.
          </div>
        </div>
      </div>
    ),
    size
  );
}
