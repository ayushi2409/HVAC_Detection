import { PostHogServerProvider } from "@nclarity/shared";
import { OpenFeature } from "@openfeature/server-sdk";

import { posthogServerClient } from "./posthogServerClient";

if (OpenFeature.providerMetadata.name !== "posthog-server-provider") {
  OpenFeature.setProviderAndWait(new PostHogServerProvider(posthogServerClient))
    .then(() => {
      console.log("PostHog Provider registered");
      posthogServerClient.reloadFeatureFlags();
    })
    .catch(console.error);
}
