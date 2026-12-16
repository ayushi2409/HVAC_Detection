"use client";

import { ApplicationInsights } from "@microsoft/applicationinsights-web";
import { useEffect } from "react";

import { env } from "@/env/client";

export const appInsights = new ApplicationInsights({
  config: {
    connectionString: env.NEXT_PUBLIC_APPLICATIONINSIGHTS_CONNECTION_STRING,
    appId: "@nclarity/dashboard",
    enableAutoRouteTracking: true,
    enableCorsCorrelation: true,
    enableRequestHeaderTracking: true,
    enableResponseHeaderTracking: true,
    excludeRequestFromAutoTrackingPatterns: [
      /atlas.microsoft.com/g,
      /markers/g,
      /r.intake-lr.com/g,
    ],
  },
});

export function AppInsights() {
  useEffect(() => {
    if (env.NEXT_PUBLIC_MODE === "local") return;
    if (appInsights.core.isInitialized) return;

    appInsights.loadAppInsights();
  }, []);

  return null;
}
