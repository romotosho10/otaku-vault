import { ImageResponse } from "next/og";

export const alt = "Otaku Vault — anime and fandom society in Benin City, Edo State";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          background: "#08080e",
          padding: "64px 72px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "radial-gradient(circle, rgba(255,77,46,0.55), rgba(255,77,46,0))",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -200,
            left: -80,
            width: 460,
            height: 460,
            borderRadius: 999,
            background: "radial-gradient(circle, rgba(160,107,255,0.35), rgba(160,107,255,0))",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              border: "2px solid rgba(255,179,71,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffb347",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            O
          </div>
          <div
            style={{
              color: "#f4ece1",
              fontSize: 22,
              letterSpacing: 8,
              fontWeight: 700,
              display: "flex",
            }}
          >
            OTAKU<span style={{ color: "#ff4d2e" }}>_</span>VAULT
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              color: "#ffb347",
              fontSize: 20,
              letterSpacing: 6,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            Benin City · Edo State
          </div>
          <div
            style={{
              color: "#f4ece1",
              fontSize: 88,
              lineHeight: 1,
              fontWeight: 800,
              letterSpacing: -3,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>ONE SCREEN.</span>
            <span>ONE VAULT.</span>
          </div>
          <div style={{ color: "#9b97a8", fontSize: 26, display: "flex" }}>
            Tournaments · Fanart walls · Community rooms · Doomsday × Filmhouse
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 44, height: 3, background: "#ff4d2e", display: "flex" }} />
          <div style={{ color: "#9b97a8", fontSize: 20, letterSpacing: 4, display: "flex" }}>
            OTAKUVAULT.CLUB
          </div>
        </div>
      </div>
    ),
    size,
  );
}
