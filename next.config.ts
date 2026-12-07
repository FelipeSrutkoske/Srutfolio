import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./i18n.ts");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:locale(pt|en)/projects/go-vit",
        destination: "/:locale/projects/ygg",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
