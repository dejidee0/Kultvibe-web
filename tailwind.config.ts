import type { Config } from "tailwindcss";
import { inkColors, inkRadius } from "./lib/design/tokens";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    // Full list so the new 390 and 1440 breakpoints sort in the right CSS order.
    // Tailwind's defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536) are unchanged.
    screens: {
      xs: "390px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      desk: "1440px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Legacy palette: used by every current page. Do not remove or remap.
        "kv-base": "#08080D",
        "kv-surface": "#0D0D14",
        "kv-card": "#111118",
        "kv-border": "rgba(255,255,255,0.07)",
        "kv-emerald": "#10B981",
        "kv-emerald-dim": "rgba(16,185,129,0.2)",
        "kv-emerald-border": "rgba(16,185,129,0.4)",
        "kv-pink": "#DB2777",
        "kv-gold": "#F0B429",
        "kv-red": "#FF4D6D",
        "kv-text": "#FFFFFF",
        "kv-muted": "rgba(255,255,255,0.4)",
        "kv-dim": "rgba(255,255,255,0.15)",
        // Ink palette (docs/design/tokens.json). Objects merge with Tailwind's
        // default scales, so yellow-500 etc. keep working.
        ink: inkColors.ink,
        graphite: inkColors.graphite,
        line: { DEFAULT: inkColors.line, strong: inkColors["line-strong"] },
        chalk: { DEFAULT: inkColors.chalk, muted: inkColors["chalk-muted"] },
        muted: inkColors.muted,
        faint: inkColors.faint,
        yellow: { DEFAULT: inkColors.yellow, tint: inkColors["yellow-tint"] },
        live: inkColors.live,
        error: inkColors.error,
        money: { DEFAULT: inkColors.money, ink: inkColors["money-ink"] },
        ice: inkColors.ice,
        cream: { line: inkColors["cream-line"], muted: inkColors["cream-muted"] },
        video: inkColors.video,
      },
      // New names so the existing `rounded` (4px) on current pages is unchanged.
      borderRadius: { ink: inkRadius.ink, pill: inkRadius.pill },
      fontFamily: {
        display: ["var(--font-display)", "Barlow Condensed", "Arial Narrow", "sans-serif"],
        inter: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      minHeight: { touch: "44px" },
      minWidth: { touch: "44px" },
      keyframes: {
        "live-pulse": { "0%, 100%": { opacity: "1" }, "50%": { opacity: ".45" } },
      },
      animation: { "live-pulse": "live-pulse 1.6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
