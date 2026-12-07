import type { Config } from "tailwindcss";

/**
 * Editorial Engineering — Tailwind theme tokens.
 * Warm archival paper + charcoal ink + editorial mustard accent.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F6F5F2",
        "paper-alt": "#EAE8F0",
        "paper-deep": "#DFDBFA",
        ink: "#201D2B",
        "ink-muted": "#52504A",
        "ink-subtle": "#78756E",
        mustard: "#C7BEFF",
        "mustard-deep": "#5141AF",
        "mustard-soft": "rgba(224, 167, 20, 0.14)",
        rule: "rgba(14, 14, 13, 0.14)",
        "rule-strong": "rgba(14, 14, 13, 0.85)",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "ui-monospace", "monospace"],
      },
      maxWidth: {
        "container-max": "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
