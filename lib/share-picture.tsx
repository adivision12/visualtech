import { ImageResponse } from "next/og";
import { site } from "./site";

export const pictureSize = { width: 1200, height: 630 };

const bars = [
  { height: 130, color: "#3b4a6b" },
  { height: 270, color: "#4470f0" },
  { height: 200, color: "#f3f6fc" },
];

// The picture people see when a page is shared in a chat or on social media.
export function sharePicture(title: string, text: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 80, gap: 70, background: "#0b1222", color: "#f3f6fc" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 38, color: "#a4b2cd" }}>{site.name}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "flex", fontSize: title.length > 22 ? 76 : 96, lineHeight: 1.05 }}>{title}</div>
            <div style={{ display: "flex", fontSize: 38, lineHeight: 1.35, color: "#a4b2cd" }}>{text}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
          {bars.map(({ height, color }) => (
            <div key={color} style={{ width: 76, height, borderRadius: 14, background: color }} />
          ))}
        </div>
      </div>
    ),
    pictureSize,
  );
}
