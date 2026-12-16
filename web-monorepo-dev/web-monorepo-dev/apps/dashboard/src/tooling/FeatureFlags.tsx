"use client";

import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import Cookies from "universal-cookie";

import { env } from "@/env/client";

if (typeof window !== "undefined") {
  const bootstrapData = new Cookies().get("ff_bootstrap") ?? {};

  posthog.init(env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: env.NEXT_PUBLIC_POSTHOG_HOST,
    disable_session_recording: env.NEXT_PUBLIC_MODE === "local",
    verbose: env.NEXT_PUBLIC_MODE === "local",
    bootstrap: bootstrapData,
    debug: env.NEXT_PUBLIC_MODE === "local",
    before_send: (cr) => {
      if (env.NEXT_PUBLIC_MODE === "local") {
        return null;
      }

      return cr;
    },
  });
}

export function PHProvider({ children }: { children: React.ReactNode }) {
  return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
