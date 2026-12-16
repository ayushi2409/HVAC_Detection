"use client";

import {
  EvaluationContext,
  Logger,
  Provider,
  ResolutionDetails,
} from "@openfeature/web-sdk";
import { type PostHog } from "posthog-js";

export class PostHogProvider implements Provider {
  metadata = {
    name: "PostHog",
  };
  private posthog: PostHog;

  constructor(posthog: PostHog) {
    this.posthog = posthog;
  }

  resolveBooleanEvaluation(
    flagKey: string,
    defaultValue: boolean = true,
    _context?: EvaluationContext,
    _logger?: Logger,
  ): ResolutionDetails<boolean> {
    const isEnabled = this.posthog.isFeatureEnabled(flagKey);

    return {
      value: isEnabled !== undefined ? isEnabled : defaultValue,
    };
  }

  resolveStringEvaluation(
    flagKey: string,
    defaultValue: string,
    _context?: EvaluationContext,
    _logger?: Logger,
  ): ResolutionDetails<string> {
    const value = this.posthog.getFeatureFlag(flagKey);

    return { value: value !== undefined ? (value as string) : defaultValue };
  }

  resolveNumberEvaluation(
    flagKey: string,
    defaultValue: number,
    _context?: EvaluationContext,
    _logger?: Logger,
  ): ResolutionDetails<number> {
    const flagValue = this.posthog.getFeatureFlag(flagKey);
    const value = parseFloat((flagValue as string) ?? defaultValue.toString());

    return { value: isNaN(value) ? defaultValue : value };
  }

  resolveObjectEvaluation<T>(
    flagKey: string,
    defaultValue: T,
    _context?: EvaluationContext,
    _logger?: Logger,
  ): ResolutionDetails<T> {
    const flagValue = this.posthog.getFeatureFlag(flagKey);

    try {
      const value = JSON.parse(
        (flagValue as string) ?? JSON.stringify(defaultValue),
      );

      return { value };
    } catch {
      return { value: defaultValue };
    }
  }
}
