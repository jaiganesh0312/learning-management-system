const { heroui, commonColors } = require("@heroui/react");

// Brand: deep teal with marigold. Teal is for actions and navigation,
// marigold for progress and achievements. Green and red are status only.
const scale = (values) =>
  Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((k, i) => [k, values[i]]));
const teal = scale(["#ecf6f5", "#d2ebe9", "#a7d7d3", "#74bcb7", "#3f9c96", "#14807a", "#0f6b66", "#0c5551", "#0a4441", "#083634"]);
const marigold = scale(["#fef7e8", "#fdecc6", "#fbdc92", "#f8c95c", "#f5b837", "#f2a81d", "#c98708", "#8f5f06", "#714b09", "#5a3c0a"]);
// Teal-tinted neutrals, darker than Tailwind's so secondary text stays readable
const gray = {
  50: "#f6f8f7", 100: "#ecf1ef", 200: "#dde5e3", 300: "#c3d0cd", 400: "#9db0ae",
  500: "#526a6a", 600: "#405657", 700: "#2d4143", 800: "#1b2e30", 900: "#14292b", 950: "#0c1b1d",
};

const brand = (primary, primaryText) => {
  const main = { ...teal, DEFAULT: primary, foreground: primaryText };
  // Same light-to-dark order in both themes, because pages pick dark shades with dark:
  const success = { ...commonColors.green, DEFAULT: "#17c964", foreground: "#0c1b1d" };
  const danger = { ...commonColors.red, DEFAULT: "#c20e4d", foreground: "#ffffff" };
  return { success, danger, primary: main, secondary: main, warning: { ...marigold, DEFAULT: "#f2a81d", foreground: "#14292b" } };
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: { extend: { colors: { gray } } },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: { colors: { ...brand("#0f6b66", "#ffffff"), background: "#f6f8f7", foreground: "#14292b", focus: "#0f6b66" } },
        dark: {
          colors: {
            ...brand("#4db6ae", "#0c1b1d"), background: "#0c1b1d", foreground: "#e7efed",
            content1: "#1b2e30", focus: "#4db6ae",
          },
        },
      },
    }),
    require("tailwindcss-animate"),
  ],
};
