import "../../global.css";
import clsx from "classnames";
import type { Metadata } from "next";
import localFont from "next/font/local";

import BroadcastMessages from "@/components/broadcast-messages/component";
import { SupportSessionBanner } from "@/components/support-session/banner";
import { AppInsights } from "@/tooling/AppInsights";
import { LogRocket } from "@/tooling/LogRocket";
import { AppProviders } from "./providers";
import "../tooling/registerPostHog";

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
  title: "nClarity Dashboard",
  description: "nClarity Dashboard - A dashboard for nClarity",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <title>nClarity Dashboard</title>
      </head>
      <body className={clsx(roboto.className, "app")}>
        <BroadcastMessages>
          <AppProviders>
            <SupportSessionBanner />
            {children}
          </AppProviders>
          <LogRocket />
          <AppInsights />
        </BroadcastMessages>
      </body>
    </html>
  );
}
