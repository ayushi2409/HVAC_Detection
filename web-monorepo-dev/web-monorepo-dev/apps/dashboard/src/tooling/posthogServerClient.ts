import { PostHog } from "posthog-node";

import { env } from "@/env/client";

export const posthogServerClient = new PostHog(env.NEXT_PUBLIC_POSTHOG_KEY, {
  host: env.NEXT_PUBLIC_POSTHOG_HOST,
  featureFlagsPollingInterval: 5000,
  preloadFeatureFlags: true,
});
