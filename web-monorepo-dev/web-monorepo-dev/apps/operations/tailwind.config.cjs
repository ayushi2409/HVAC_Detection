/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    preflight: false,
  },
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "../../packages/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "false",
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-roboto)", "sans-serif"],
      },
      textColor: "rgba(0, 0, 0, 0.87)",
      colors: {
        brand: {
          DEFAULT: "#659E36",
          950: "#254608",
          900: "#2D530C",
          800: "#396613",
          700: "#487A1F",
          600: "#568C29",
          500: "#659E36",
          400: "#75AE45",
          300: "#86BD59",
          200: "#9ACC70",
          100: "#AEDC88",
          50: "#C4EBA3",
        },
      },
      boxShadow: {
        mui: "rgba(0, 0, 0, 0.2) 0px 3px 1px -2px, rgba(0, 0, 0, 0.14) 0px 2px 2px 0px, rgba(0, 0, 0, 0.12) 0px 1px 5px 0px",
      },
    },
  },
  plugins: [
    require("@nclarity/ui/tailwind.cjs"),
    require("@tailwindcss/forms"),
  ],
};
