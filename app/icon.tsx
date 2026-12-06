import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          background: "#10131a",
          border: "1px solid #ef3340",
        }}
      >
        <svg width="27" height="27" viewBox="0 0 80 80" fill="none">
          <path d="M40 3.5 68.5 13.7v23.7c0 18-11.1 31.5-28.5 39C22.6 68.9 11.5 55.4 11.5 37.4V13.7L40 3.5Z" fill="#10131A" stroke="#EF3340" strokeWidth="4" />
          <circle cx="40" cy="33.5" r="20.5" fill="#151922" stroke="#F4BC58" strokeWidth="3.5" />
          <path d="M40 13v41M19.5 33.5h41M25.5 19l29 29M54.5 19l-29 29" stroke="#F4BC58" strokeLinecap="round" strokeWidth="3" />
          <circle cx="40" cy="33.5" r="5.6" fill="#EF3340" stroke="#10131A" strokeWidth="2" />
          <circle cx="40" cy="33.5" r="1.7" fill="#FFF2D3" />
        </svg>
      </div>
    ),
    size,
  );
}
