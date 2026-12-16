"use client";

import { createTheme } from "@mui/material/styles";
import localFont from "next/font/local";

declare module "@mui/material/styles" {
  interface Palette {
    custom: {
      lightGrey: string;
      grey: string[];
    };
  }

  interface PaletteOptions {
    custom?: {
      lightGrey?: string;
      grey?: string[];
    };
  }

  interface Theme {
    colors: {
      primaryText: string;
    };
  }

  interface ThemeOptions {
    colors?: {
      primaryText?: string;
    };
  }
}

const roboto = localFont({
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
  display: "swap",
});

export default createTheme({
  palette: {
    primary: {
      main: "#659E36",
    },
    secondary: {
      main: "#fff",
    },
    custom: {
      lightGrey: "#f5f5f5",
      grey: ["#eaeaea", "#a6a7ad"],
    },
  },
  colors: {
    primaryText: "#ffffff",
  },
  typography: {
    fontFamily: roboto.style.fontFamily,
    h2: {
      fontFamily: roboto.style.fontFamily,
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
