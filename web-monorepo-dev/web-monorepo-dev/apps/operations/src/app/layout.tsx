/* eslint-disable react-refresh/only-export-components */
import "../styles/main.css";
import { Toaster } from "@nclarity/ui";
import clsx from "classnames";
import type { Metadata } from "next";
import localFont from "next/font/local";
import React from "react";

import { AppInsights } from "@/tooling/AppInsights";
import { LogRocket } from "@/tooling/LogRocket";
import { AppProviders } from "./providers";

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
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "nClarity Operations",
  description: "nClarity Operations",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-gray-50">
      <head>
        <meta name="theme-color" content="#659E36" />
      </head>
      <body className={clsx(roboto.className, "h-full bg-gray-50")}>
        <AppProviders>{children}</AppProviders>
        <Toaster richColors position="top-right" />
        <LogRocket />
        <AppInsights />
      </body>
    </html>
  );
}
