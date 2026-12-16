"use client";

import { CssBaseline, StyledEngineProvider } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import "azure-maps-control/dist/atlas.min.css";
import "regenerator-runtime";
import { Toaster } from "@nclarity/ui";
import { DateTime } from "luxon";
import { useState } from "react";

import { convertUtcToTimezone } from "@/core/utils/timezone.utils";
import { env } from "@/env/client";
import { PHProvider } from "@/tooling/FeatureFlags";
import theme from "../config/theme";
import FeedbackMessagesProvider from "../core/contexts/FeedbackMessages/FeedbackMessage";
import getQueryClient from "./getQueryClient";

declare module "luxon/src/datetime" {
  export interface DateTime {
    toInputDateTimeLocal: () => string;
    toBuildingTime: (timezone?: string | null, format?: string) => string;
  }
}

DateTime.prototype.toInputDateTimeLocal = function (): string {
  const _self = this as DateTime;

  return _self.toFormat("yyyy-MM-dd'T'HH:mm");
};

DateTime.prototype.toBuildingTime = function (
  timezone?: string | null,
  format?: string,
): string {
  const _self = this as DateTime;
  const dt = timezone
    ? convertUtcToTimezone(_self.toUTC().toISO() as string, timezone)
    : _self;

  if (format) {
    return dt.toFormat(format);
  }

  return dt.toFormat("MM/dd hh:mm a");
};

export function AppProviders(props: { children: React.ReactNode }) {
  const { children } = props;

  // eslint-disable-next-line react/hook-use-state
  const [queryClient] = useState(() => getQueryClient());

  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <PHProvider>
        <ThemeProvider theme={theme}>
          <StyledEngineProvider injectFirst>
            <FeedbackMessagesProvider>
              <CssBaseline />
              <QueryClientProvider client={queryClient}>
                {children}
                <Toaster richColors position="top-right" />
                {env.NEXT_PUBLIC_MODE === "local" ? (
                  <ReactQueryDevtools initialIsOpen={false} />
                ) : null}
              </QueryClientProvider>
            </FeedbackMessagesProvider>
          </StyledEngineProvider>
        </ThemeProvider>
      </PHProvider>
    </AppRouterCacheProvider>
  );
}
