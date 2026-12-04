import { ImageResponse } from "next/og";

export const alt = "Khurukshetra — Compete. Conquer. Become a Champion.";
export const size = { width: 1200, height: 630 };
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
          background: "#07080c",
          color: "white",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 3, color: "#ef4444" }}>KHURUKSHETRA</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 68, lineHeight: 1.05, fontWeight: 700 }}>
          <span>Compete. Conquer.</span>
          <span>Become a Champion.</span>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#cbd5e1" }}>Nepal&apos;s esports tournament platform</div>
      </div>
    ),
    size,
  );
}
