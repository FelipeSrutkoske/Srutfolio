import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/i18n";
import { profile } from "@/data/profile";

export const alt = "Felipe Srutkoske · Ygg, Brokkr, TrackIt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [art, display] = await Promise.all([
    readFile(join(process.cwd(), "app/share.jpg")),
    readFile(join(process.cwd(), "app/fonts/archivo.ttf")),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundImage: `url(data:image/jpeg;base64,${art.toString("base64")})`,
        backgroundSize: "1200px 630px",
        color: "#f7f6ff",
        padding: 65,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontSize: 30,
      }}
    >
      <span style={{ color: "#caff70", marginBottom: 32 }}>
        {locale === "en" ? profile.roleEn : profile.role}
      </span>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontFamily: "Archivo",
          fontSize: 120,
          lineHeight: 1,
          letterSpacing: -6,
        }}
      >
        <span>Felipe</span>
        <span style={{ color: "#c2acff" }}>Srutkoske</span>
      </div>
      <span style={{ marginTop: 32 }}>Ygg · Brokkr · TrackIt</span>
    </div>,
    { ...size, fonts: [{ name: "Archivo", data: display, style: "normal" }] },
  );
}
