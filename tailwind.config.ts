import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        "paper-alt": "rgb(var(--surface-rgb) / <alpha-value>)",
        "paper-deep": "var(--border)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        "ink-muted": "var(--muted)",
        "ink-subtle": "var(--muted)",
        mustard: "var(--border)",
        "mustard-deep": "var(--accent)",
        "mustard-soft": "var(--surface)",
        rule: "var(--border)",
        "rule-strong": "var(--ink)",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: {
        "container-max": "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
