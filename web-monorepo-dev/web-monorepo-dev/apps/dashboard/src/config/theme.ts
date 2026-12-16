import { createTheme } from "@mui/material/styles";
import localFont from "next/font/local";

export type CustomCommonColors =
  | "#eaeaea"
  | "#a6a7ad"
  | "#f1f1f1"
  | "#000000"
  | "#00001a"
  | "#3E3E3E"
  | "#4a4b4c"
  | "#707070"
  | "#838383"
  | "#999999"
  | "#1395ba"
  | "#ebc844"
  | "#f16c20"
  | "#EAC75026"
  | "#c02e1d";

declare module "@mui/material/styles/createPalette" {
  export interface CommonColors {
    blue: ["#1395ba"];
    coal: ["#3E3E3E", "#4a4b4c", "#707070", "#838383", "#999999"];
    dark: ["#000000", "#00001a"];
    grey: ["#eaeaea", "#a6a7ad", "#f1f1f1"];
    lightGrey: "#f5f5f5";
    red: ["#c02e1d", "#C74D43"];
    yellow: ["#ebc844", "#f16c20", "#EAC75026"];
  }
}

declare module "@mui/material/styles/createTheme" {
  export interface ThemeOptions {
    colors: {
      primaryText: string;
    };
  }
}

export const roboto = localFont({
  src: [
    {
      path: "../../public/fonts/Roboto-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/Roboto-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Roboto-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Roboto-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-roboto",
  display: "swap",
});

const theme = createTheme({
  palette: {
    primary: {
      main: "#6f359e",
    },
    secondary: {
      main: "#fff",
    },
    common: {
      lightGrey: "#f5f5f5",
      grey: ["#eaeaea", "#a6a7ad", "#f1f1f1"],
      dark: ["#000000", "#00001a"],
      coal: ["#3E3E3E", "#4a4b4c", "#707070", "#838383", "#999999"],
      blue: ["#1395ba"],
      yellow: ["#ebc844", "#f16c20", "#EAC75026"],
      red: ["#c02e1d", "#C74D43"],
    },
  },
  colors: {
    primaryText: "#ffffff",
  },
  typography: {
    fontFamily: roboto.style.fontFamily,
    h2: {
      fontSize: 45,
      fontWeight: "bold",
      color: "#3e3e3e",
    },
    button: {
      fontFamily: roboto.style.fontFamily,
      fontWeight: 500,
      fontSize: "0.875rem",
      lineHeight: 1.75,
      letterSpacing: "0.02857em",
      textTransform: "none",
    },
  },
});

export default theme;
