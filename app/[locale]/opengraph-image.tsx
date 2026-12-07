import { ImageResponse } from "next/og";
import { routing } from "@/i18n";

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
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#5141af",
        color: "#f1edff",
        padding: 65,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 56 }}>Felipe</span>
        <strong style={{ fontSize: 155, letterSpacing: -9 }}>Srutkoske</strong>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 32,
        }}
      >
        <span>
          {locale === "en" ? "Fullstack developer" : "Desenvolvedor fullstack"}
        </span>
        <span>Ygg · Brokkr · TrackIt</span>
      </div>
    </div>,
    size,
  );
}
