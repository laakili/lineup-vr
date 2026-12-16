import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink:    "#f2f5fb",   // main bg — light blue
        panel:  "#e8edf8",   // section panel
        card:   "#ffffff",   // card surface
        border: "#c8d4e8",   // border
        muted:  "#6a7a9c",   // muted text
        gold:   "#e8b84b",   // accent gold
        forest: "#1a3a7a",   // navy blue (primary)
        alpine: "#38b8e8",   // cyan blue (secondary)
        stone:  "#111e3c",   // near-black text
        fog:    "#f8faff",   // cloud white
      },
      fontFamily: {
        sans:    ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeUp:   { from: { opacity: "0", transform: "translateY(24px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        fadeIn:   { from: { opacity: "0" }, to: { opacity: "1" } },
        shimmer:  { "0%": { backgroundPosition: "-800px 0" }, "100%": { backgroundPosition: "800px 0" } },
        ping:     { "75%,100%": { transform: "scale(2)", opacity: "0" } },
      },
      animation: {
        fadeUp:  "fadeUp 0.6s ease forwards",
        fadeIn:  "fadeIn 0.4s ease forwards",
        shimmer: "shimmer 1.6s infinite linear",
      },
    },
  },
  plugins: [],
};

export default config;
