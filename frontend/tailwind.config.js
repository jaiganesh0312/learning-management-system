import animate from "tailwindcss-animate";

const scale = (v) => Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((k, i) => [k, v[i]]));
const hsl = (name) => `hsl(var(--${name}) / <alpha-value>)`;

// Teal is the interactive colour. 500 is the brand accent; 600 is one step darker so white text passes WCAG AA.
const teal = scale(["#f0fdfa", "#ccfbf1", "#99f6e4", "#5eead4", "#2dd4bf", "#0d9488", "#0f766e", "#115e59", "#134e4a", "#042f2e"]);
const green = scale(["#f0fdf4", "#dcfce7", "#bbf7d0", "#86efac", "#4ade80", "#16a34a", "#15803d", "#166534", "#14532d", "#052e16"]);
const amber = scale(["#fffbeb", "#fef3c7", "#fde68a", "#fcd34d", "#fbbf24", "#d97706", "#b45309", "#92400e", "#78350f", "#451a03"]);
const rose = scale(["#fff1f2", "#ffe4e6", "#fecdd3", "#fda4af", "#fb7185", "#e11d48", "#be123c", "#9f1239", "#881337", "#4c0519"]);
const gray = {
  50: "#f7f8fa", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1", 400: "#9aa8bd",
  500: "#64748b", 600: "#5b6a81", 700: "#3a4a66", 800: "#1c2a44", 900: "#121c30", 950: "#0b1322",
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        gray,
        navy: { DEFAULT: "#14243a", light: "#1f3352", muted: "#a9b8cf" },
        primary: { ...teal, DEFAULT: hsl("primary"), foreground: hsl("primary-foreground") },
        secondary: { ...teal, DEFAULT: hsl("muted"), foreground: hsl("foreground") },
        success: { ...green, DEFAULT: green[500] },
        warning: { ...amber, DEFAULT: amber[500] },
        danger: { ...rose, DEFAULT: rose[500] },
        background: hsl("background"),
        foreground: hsl("foreground"),
        card: { DEFAULT: hsl("card"), foreground: hsl("foreground") },
        popover: { DEFAULT: hsl("popover"), foreground: hsl("foreground") },
        muted: { DEFAULT: hsl("muted"), foreground: hsl("muted-foreground") },
        border: hsl("border"),
        divider: hsl("border"),
        input: hsl("input"),
        ring: hsl("ring"),
        link: hsl("link"),
      },
      borderColor: { DEFAULT: "hsl(var(--border))" },
      borderRadius: { sm: "6px", md: "10px", lg: "10px", xl: "12px", "2xl": "14px", "3xl": "14px" },
      boxShadow: {
        xs: "0 1px 2px rgb(20 36 58 / 0.04)",
        sm: "0 1px 3px rgb(20 36 58 / 0.06)",
        md: "0 4px 12px -2px rgb(20 36 58 / 0.08)",
        lg: "0 10px 24px -6px rgb(20 36 58 / 0.12)",
        xl: "0 18px 40px -10px rgb(20 36 58 / 0.18)",
      },
      fontFamily: { sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"] },
      fontSize: { tiny: ["0.75rem", "1rem"], small: ["0.875rem", "1.25rem"] },
    },
  },
  plugins: [animate],
};
