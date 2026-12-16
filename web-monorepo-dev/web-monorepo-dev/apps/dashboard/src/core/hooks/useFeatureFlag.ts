"use client";

import { useFeatureFlagEnabled } from "posthog-js/react";

/**
 * Custom hook to fetch a feature flag's value using PostHog.
 *
 * @param flagKey The key of the feature flag to evaluate.
 * @returns The current value of the feature flag.
 */

export function useFeatureFlag(flagKey: string, defaultValue?: boolean) {
  const result = useFeatureFlagEnabled(flagKey);

  return result ?? defaultValue ?? false;
}
