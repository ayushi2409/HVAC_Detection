"use client";

import { CssBaseline, StyledEngineProvider } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { PropsWithChildren, useState } from "react";

import { env } from "@/env/client";
import theme from "../config/theme.config";
import getQueryClient from "./getQueryClient";

export function AppProviders(
  props: PropsWithChildren<Record<string, unknown>>,
) {
  const { children } = props;

  // eslint-disable-next-line react/hook-use-state
  const [queryClient] = useState(() => getQueryClient());

  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={theme}>
        <StyledEngineProvider injectFirst>
          <CssBaseline />
          <QueryClientProvider client={queryClient}>
            {children}
            {env.NEXT_PUBLIC_ENV !== "production" ? (
              <ReactQueryDevtools initialIsOpen={false} />
            ) : null}
          </QueryClientProvider>
        </StyledEngineProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
