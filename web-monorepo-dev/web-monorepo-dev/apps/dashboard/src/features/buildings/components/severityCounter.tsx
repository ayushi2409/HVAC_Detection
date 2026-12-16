import { makeHumanReadableString } from "@nclarity/shared";
import { RuleAlertSeverity } from "@nclarityai/contracts";

import { BuildingsCondition } from "@/app/(private)/buildings/_core/client";

export function CounterOfSeverity({
  buildingData,
}: {
  buildingData: BuildingsCondition[];
}) {
  const SEVERITY_LEVELS: Record<string, RuleAlertSeverity | "reviewed"> = {
    critical: "critical",
    general: "general",
    moderate: "moderate",
    stable: "stable",
    reviewed: "reviewed",
  };

  const summaryPerSeverity = buildingData?.reduce(
    (acc, building) => {
      const normalizedCondition =
        building.condition.toLowerCase() as keyof typeof SEVERITY_LEVELS;
      const validCondition = SEVERITY_LEVELS[normalizedCondition] || "stable";

      (acc as Record<RuleAlertSeverity, number>)[validCondition] += 1;

      return acc;
    },
    {
      stable: 0,
      general: 0,
      moderate: 0,
      critical: 0,
      reviewed: 0,
    },
  ) ?? {
    stable: 0,
    general: 0,
    moderate: 0,
    critical: 0,
    reviewed: 0,
  };

  return (
    <div className="rounded-lg bg-white p-4 shadow-md">
      <ul className="flex list-none flex-row justify-around">
        <li className="inline-block">
          <p className="m-0">Building Status:</p>
        </li>
        {Object.entries(summaryPerSeverity).map(([severity, count]) => (
          <li key={severity} className={`status-${severity} flex`}>
            <span
              className={`bg-status-${severity} mr-2 flex h-6 w-6 items-center justify-center rounded-full`}
            >
              {count}
            </span>
            {makeHumanReadableString(severity)}
          </li>
        ))}
      </ul>
    </div>
  );
}
