const plugin = require("tailwindcss/plugin");

const nclarityUiPlugin = plugin((_args) => {}, {
  theme: {
    extend: {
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "animate-in": "animate-in 0.2s ease-in",
        "animate-out": "animate-in 0.2s ease-out",
        spinner: "spinner 1s infinite",
      },
      backgroundColor: {
        stableAlertSeverity: "rgba(76, 175, 80, 0.2)",
        generalAlertSeverity: "rgba(235, 200, 68, 0.2)",
        moderateAlertSeverity: "rgba(241, 108, 32, 0.2)",
        criticalAlertSeverity: "rgba(192, 46, 29, 0.2)",
        reviewedAlert: "rgba(46, 155, 188, 1)",
      },
      textColor: {
        stableAlertSeverity: "rgba(76, 175, 80, 1)",
        generalAlertSeverity: "rgba(235, 200, 68, 1)",
        moderateAlertSeverity: "rgba(241, 108, 32, 1)",
        criticalAlertSeverity: "rgba(192, 46, 29, 1)",
        reviewedAlert: "#2E9BBC",
      },
    },
  },
});

module.exports = nclarityUiPlugin;
