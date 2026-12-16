/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    preflight: false,
  },
  important: "body",
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "../../packages/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "false",
  theme: {
    extend: {
      colors: {
        brand: {
          950: "#2A0846",
          900: "#380E59",
          800: "#45166C",
          700: "#541F7E",
          600: "#622A8F",
          500: "#6F359E",
          400: "#7D42AD",
          300: "#8C51BB",
          200: "#9C62CA",
          100: "#AC74D9",
          50: "#BD87E8",
          DEFAULT: "#6F359E",
        },
        customerColor: "#FFECC1",
        buildingColor: "#C1E4FF",
        status: {
          static: "#E8EDDB",
          general: "#FAF1D3",
          moderate: "#FBDACB",
          critical: "#EFCBC8",
          reviewed: "#C7E4ED",
        },
        statusText: {
          stable: "rgba(76, 175, 80, 1)",
          general: "#EBC844",
          moderate: "#F17F4A",
          critical: "#C54940",
          reviewed: "#2E9BBC",
        },
      },
      backgroundColor: {
        stableAlertSeverity: "rgba(76, 175, 80, 0.2)",
        generalAlertSeverity: "rgba(235, 200, 68, 0.2)",
        moderateAlertSeverity: "rgba(241, 108, 32, 0.2)",
        criticalAlertSeverity: "rgba(192, 46, 29, 0.2)",
        reviewedAlert: "rgba(46, 155, 188, 1)",
        stable: "#4caf50",
        general: "#EBC844",
        moderate: "#F17F4A",
        critical: "#C54940",
        reviewed: "#2E9BBC",
      },
      textColor: {
        stableAlertSeverity: "rgba(76, 175, 80, 1)",
        generalAlertSeverity: "rgba(235, 200, 68, 1)",
        moderateAlertSeverity: "rgba(241, 108, 32, 1)",
        criticalAlertSeverity: "rgba(192, 46, 29, 1)",
        reviewedAlert: "#2E9BBC",
        noCallChiller: "#B1B1B1",
        coolingChiller: "#1395BA",
        pumpCommandChiller: "#0ba14b",
      },
      minHeight: {
        appBar: "64px",
      },
      width: {
        sidebarOpen: "270px",
        sidebarClosed: "70px",
        contentOpen: "calc(100vw - 270px)",
        contentClosed: "calc(100vw - 70px)",
        screenMinusDrawer: `calc(100% - ${270}px)`,
      },
      margin: {
        contentOpen: "0 0 0 270px",
        contentClosed: "0 0 0 70px",
      },
      backgroundImage: {
        publicLayout: "url('./public/bg-main.svg')",
      },
      boxShadow: {
        elevation:
          "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "animate-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "animate-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        spinner: {
          to: { transform: "rotate(.5turn)" },
        },
        ripple: {
          "0%": {
            top: "80px",
            left: "80px",
            width: "0",
            height: "0",
            opacity: "1",
          },
          "100%": {
            top: "0",
            left: "0",
            width: "160px",
            height: "160px",
            opacity: "0",
          },
        },
        slide: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(400%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.3s ease-in-out",
        "accordion-up": "accordion-up 0.3s ease-in-out",
        "animate-in": "animate-in 0.4s ease-in-out",
        "animate-out": "animate-out 0.4s ease-in-out",
        spinner: "spinner 1s infinite",
        ripple: "ripple 1.5s cubic-bezier(0, 0.2, 0.8, 1) infinite",
        slide: "slide 1.5s ease-in-out infinite",
      },
    },
    plugins: [
      require("@tailwindcss/forms"),
      require("@nclarity/ui/tailwind.cjs"),
    ],
  },
};
