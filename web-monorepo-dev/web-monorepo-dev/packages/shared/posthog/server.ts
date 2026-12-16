import {
  EvaluationContext,
  JsonValue,
  Provider,
  ResolutionDetails,
} from "@openfeature/server-sdk";
import { PostHog } from "posthog-node";

export class PostHogServerProvider implements Provider {
  metadata = {
    name: "posthog-server-provider",
  };

  constructor(private posthogClient: PostHog) {}

  async resolveBooleanEvaluation(
    flagKey: string,
    defaultValue: boolean,
    context: EvaluationContext,
  ): Promise<ResolutionDetails<boolean>> {
    if (context.targetingKey) {
      const isEnabled = await this.posthogClient.isFeatureEnabled(
        flagKey,
        context.targetingKey,
      );

      return {
        value: isEnabled ?? defaultValue,
      };
    }

    return {
      value: defaultValue,
    };
  }

  async resolveNumberEvaluation(
    flagKey: string,
    defaultValue: number,
    context: EvaluationContext,
  ): Promise<ResolutionDetails<number>> {
    if (context.targetingKey) {
      const isEnabled = await this.posthogClient.isFeatureEnabled(
        flagKey,
        context.targetingKey,
      );

      return {
        value: isEnabled ? 1 : 0,
      };
    }

    return {
      value: defaultValue,
    };
  }

  async resolveStringEvaluation(
    flagKey: string,
    defaultValue: string,
    context: EvaluationContext,
  ): Promise<ResolutionDetails<string>> {
    if (context.targetingKey) {
      const isEnabled = await this.posthogClient.getFeatureFlag(
        flagKey,
        context.targetingKey,
      );

      return {
        value: isEnabled ? "true" : "false",
      };
    }

    return {
      value: defaultValue,
    };
  }

  async resolveObjectEvaluation<T extends JsonValue>(
    flagKey: string,
    defaultValue: T,
    context: EvaluationContext,
  ): Promise<ResolutionDetails<T>> {
    if (context.targetingKey) {
      const payload = await this.posthogClient.getFeatureFlagPayload(
        flagKey,
        context.targetingKey,
      );

      return {
        value: payload as T,
      };
    }

    return {
      value: defaultValue,
    };
  }
}
