import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Huellitas Arcoíris — Adopción de perritos rescatados en Querétaro";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/assets/logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const rainbow = ["#E8505B", "#F4A259", "#F6D55C", "#5DBB63", "#16808A", "#B394D4"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#FBF4E8",
        }}
      >
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 80px", gap: 60 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={380} height={380} alt="" style={{ borderRadius: 190 }} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 76, fontWeight: 800, color: "#4A3B33", lineHeight: 1.05 }}>
              Huellitas Arcoíris
            </div>
            <div style={{ fontSize: 38, color: "#16808A", marginTop: 24, lineHeight: 1.25 }}>
              Adopta un perrito rescatado en Querétaro
            </div>
            <div style={{ fontSize: 28, color: "#4A3B33", opacity: 0.7, marginTop: 28 }}>
              huellitasarcoiris.com
            </div>
          </div>
        </div>
        <div style={{ display: "flex", height: 24 }}>
          {rainbow.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
