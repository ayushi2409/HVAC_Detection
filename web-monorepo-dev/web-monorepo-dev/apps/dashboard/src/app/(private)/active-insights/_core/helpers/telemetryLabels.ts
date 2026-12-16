import { makeHumanReadableString } from "@nclarity/shared";

import { allOptionsLabels } from "@/app/(private)/insights/_core/components/group/labelsDefinitions/options";

/** Measure key → display label, falling back to a humanised key. */
export function findLabel(value: string) {
  const newOptionLabels = [
    ...allOptionsLabels,
    {
      label: "Current (Line 2)",
      value: "amps-2",
    },
    {
      label: "Current (Line 3)",
      value: "amps-3",
    },
    {
      label: "Volts (Line 2)",
      value: "volts-2",
    },
    {
      label: "Volts (Line 3)",
      value: "volts-3",
    },
  ];
  const labelObject = newOptionLabels.find((label) => label.value === value);

  if (!labelObject) {
    return makeHumanReadableString(value);
  }

  return labelObject.label;
}

/** Telemetry value → display string; arrays are joined, keys are humanised. */
export function valueRenderer(value: unknown): string {
  if (typeof value === "number") {
    return value.toLocaleString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => valueRenderer(item)).join(", ");
  }

  const possibleTelemetryLabel = allOptionsLabels.find(
    (label) => label.value === value,
  );

  if (possibleTelemetryLabel) {
    return possibleTelemetryLabel.label;
  }

  if (!value) {
    return "";
  }

  return makeHumanReadableString(value as string);
}
