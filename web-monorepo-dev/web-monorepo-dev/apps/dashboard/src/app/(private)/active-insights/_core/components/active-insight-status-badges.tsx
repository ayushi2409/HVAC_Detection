import React from "react";

import {
  AiFaultCategory,
  InsightSource,
  type ActiveInsightStatusBadgesProps,
} from "../aiFaults.api";

function chipClasses(variant: "list" | "detail"): string {
  return variant === "detail"
    ? "inline-block rounded border border-solid px-2 py-0.5 text-xs font-medium"
    : "inline-block rounded border border-solid px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide";
}

function resolvedLabel(resolutionCategory?: AiFaultCategory): string {
  if (resolutionCategory === AiFaultCategory.Valid) {
    return "Resolved - Valid";
  }

  if (resolutionCategory === AiFaultCategory.Invalid) {
    return "Resolved - Invalid";
  }

  return "Resolved";
}

export function ActiveInsightStatusBadges(
  props: ActiveInsightStatusBadgesProps,
): React.ReactNode {
  const { isResolved, isReviewed, resolutionCategory, source, variant } = props;
  const showReviewed = !isResolved && isReviewed;

  if (!source && !isResolved && !showReviewed) {
    return;
  }

  const chip = chipClasses(variant);
  const sourceLabels: Record<InsightSource, string> = {
    [InsightSource.Model]: "Model",
    [InsightSource.Rule]: "Rule",
  };
  // Detail header places these chips inside an existing badge row (so they
  // align with the other tags); list rows render them on their own line.
  const containerClass =
    variant === "detail"
      ? "contents"
      : "mt-1 flex flex-wrap items-center gap-1";

  return (
    <div className={containerClass}>
      {source ? (
        <span className={`${chip} border-brand/40 text-brand bg-neutral-100`}>
          {sourceLabels[source]}
        </span>
      ) : null}
      {isResolved ? (
        <span
          className={`${chip} border-neutral-300 bg-neutral-100 text-black/70`}
        >
          {resolvedLabel(resolutionCategory)}
        </span>
      ) : null}
      {showReviewed ? (
        <span className={`${chip} border-cyan-200 bg-cyan-50 text-cyan-900`}>
          Reviewed
        </span>
      ) : null}
    </div>
  );
}
