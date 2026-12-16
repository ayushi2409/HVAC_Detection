"use client";

import { getTelemetryKeyFullLabel } from "@/core/helpers/getTelemetryKeyFullLabel";

const TELEMETRY_INDICATOR_COLORS = [
  "#2563eb",
  "#16a34a",
  "#ea580c",
  "#9333ea",
  "#dc2626",
  "#0891b2",
  "#ca8a04",
  "#db2777",
  "#4f46e5",
  "#0d9488",
] as const;

function getTelemetryIndicatorColor(index: number): string {
  return TELEMETRY_INDICATOR_COLORS[index % TELEMETRY_INDICATOR_COLORS.length];
}

function TelemetryIndicator(props: { color: string }) {
  const { color } = props;

  return (
    <span
      aria-hidden
      className="inline-flex w-4 shrink-0 items-center justify-center"
    >
      <span
        className="h-[3px] w-3.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

function TelemetryKeyLabel(props: { telemetryKey: string }) {
  const { telemetryKey } = props;
  const fullLabel = getTelemetryKeyFullLabel(telemetryKey);
  const displayLabel = fullLabel ?? telemetryKey.replaceAll("_", " ");

  return (
    <span
      title={displayLabel}
      className="min-w-0 truncate"
      aria-label={
        fullLabel
          ? `${fullLabel}, telemetry key: ${telemetryKey}`
          : `Telemetry key: ${telemetryKey}`
      }
    >
      {displayLabel}
    </span>
  );
}

type TelemetryRow = {
  key: string;
  value: string;
};

type ActiveInsightKeyTelemetryListProps = {
  deviceId: string;
  entries: readonly (readonly [string, unknown])[];
};

export function ActiveInsightKeyTelemetryList(
  props: ActiveInsightKeyTelemetryListProps,
) {
  const { deviceId, entries } = props;

  const rows: TelemetryRow[] = [
    { key: "pulse_id", value: deviceId },
    ...entries.map(([key, value]) => ({ key, value: String(value) })),
  ];

  return (
    <ul className="m-0 list-none space-y-2 p-0">
      {rows.map((row, index) => (
        <li
          key={row.key}
          className="flex items-center justify-between gap-2 text-sm"
        >
          <span className="flex min-w-0 items-center gap-2 text-black/75">
            <TelemetryIndicator color={getTelemetryIndicatorColor(index)} />
            <TelemetryKeyLabel telemetryKey={row.key} />
          </span>
          <span className="shrink-0 font-medium tabular-nums text-black/85">
            {row.value}
          </span>
        </li>
      ))}
    </ul>
  );
}
