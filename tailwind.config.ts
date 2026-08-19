import type { Config } from "tailwindcss";

/** SCALE INDIA design tokens - derived from the six-segment brand mark. */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#0B6EB4",
          blueDark: "#08528A",
          blueSoft: "#E7F1FA",
          teal: "#12A594",
          green: "#7CBF45",
          yellow: "#FBCB0A",
          orange: "#F5871F",
          red: "#EF4B2B",
        },
        ink: {
          900: "#0C1524",
          700: "#243247",
          500: "#4A5A73",
          300: "#8B99AE",
          100: "#D6DEE8",
        },
        canvas: "#F2F5F9",
        surface: "#FFFFFF",
        line: "#E2E8F0",
      },
      fontFamily: {
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        display: ["'IBM Plex Sans Condensed'", "'IBM Plex Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(12,21,36,.06), 0 8px 24px -12px rgba(12,21,36,.18)",
        pop: "0 12px 40px -12px rgba(12,21,36,.32)",
      },
      borderRadius: { xl: "12px", "2xl": "16px" },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { "fade-up": "fade-up .28s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
