"use client";

import posthog from "posthog-js";

export class FeatureFlagEvaluator {
  private static instance = posthog;

  public static isFeatureEnabled(flagKey: string): boolean | undefined {
    return FeatureFlagEvaluator.instance.isFeatureEnabled(flagKey);
  }
}
