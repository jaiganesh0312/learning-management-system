const { heroui, commonColors } = require("@heroui/react");

// Brand: plum with lime. Plum is for actions and navigation, lime ("secondary")
// for progress and achievements. Green, orange and red are status only.
const scale = (values) =>
  Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((k, i) => [k, values[i]]));
const plum = scale(["#f9eff6", "#f2dced", "#e5b9da", "#d391c0", "#b766a2", "#8f3f7a", "#6b2d5c", "#57244b", "#431c3a", "#30142a"]);
const lime = scale(["#f7fbe6", "#edf6c6", "#dded94", "#cbe063", "#b5d33c", "#9fbe2a", "#7e981d", "#5f7316", "#475612", "#343f0f"]);
const orange = scale(["#fff3e8", "#ffe2c7", "#ffc690", "#ffa658", "#f58a2e", "#d96c12", "#b4560b", "#8f4308", "#6e3406", "#512604"]);
// Plum-tinted neutrals, darker than Tailwind's so secondary text stays readable
const gray = {
  50: "#f9f7f9", 100: "#f2eef1", 200: "#e6dfe4", 300: "#cfc4cc", 400: "#ae9fab",
  500: "#6b5966", 600: "#554550", 700: "#41323d", 800: "#2e212a", 900: "#24171f", 950: "#160e13",
};

const brand = (primary, primaryText) => {
  const main = { ...plum, DEFAULT: primary, foreground: primaryText };
  // Same light-to-dark order in both themes, because pages pick dark shades with dark:
  const success = { ...commonColors.green, DEFAULT: "#17c964", foreground: "#160e13" };
  const danger = { ...commonColors.red, DEFAULT: "#c20e4d", foreground: "#ffffff" };
  return {
    success, danger, primary: main,
    secondary: { ...lime, DEFAULT: "#9fbe2a", foreground: "#24171f" },
    warning: { ...orange, DEFAULT: "#f58a2e", foreground: "#24171f" },
  };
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
        light: { colors: { ...brand("#6b2d5c", "#ffffff"), background: "#f9f7f9", foreground: "#24171f", focus: "#6b2d5c" } },
        dark: {
          colors: {
            ...brand("#d391c0", "#160e13"), background: "#160e13", foreground: "#f1e9ee",
            content1: "#2e212a", focus: "#d391c0",
          },
        },
      },
    }),
    require("tailwindcss-animate"),
  ],
};
