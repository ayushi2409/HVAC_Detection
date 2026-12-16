import { themeQuartz } from "ag-grid-community";

export const agGridNclarityTheme = themeQuartz.withParams({
  accentColor: "#6F359E",
  backgroundColor: "#FFFFFF",
  browserColorScheme: "light",
  chromeBackgroundColor: {
    ref: "foregroundColor",
    mix: 0.07,
    onto: "backgroundColor",
  },
  columnBorder: false,
  fontFamily: "inherit",
  foregroundColor: "#000000CC",
  headerFontFamily: "inherit",
  headerFontSize: 14,
  headerFontWeight: 600,
  headerRowBorder: true,
  wrapperBorder: true,
});
