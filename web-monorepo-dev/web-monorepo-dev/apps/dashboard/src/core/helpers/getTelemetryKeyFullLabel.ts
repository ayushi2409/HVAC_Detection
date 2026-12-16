import { CHARTS_MAPPING } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { allOptionsLabels } from "@/app/(private)/insights/_core/components/group/labelsDefinitions/options";
import EQUIPMENT from "@/constants/equipment";

/**
 * PascalCase chart measure names → snake_case base in key_telemetry API.
 * Simple keys (lltc, spc, amps) use lowercase as-is (lltc_1, amps_2, …).
 */
const CHART_NAME_TO_API_SNAKE: Record<string, string> = {
  LLCSatTemp: "llcsat_temp",
  SLCSatTemp: "slcsat_temp",
  SLCSuperHeat: "slcsuper_heat",
  LLCSubCooling: "llcsub_cooling",
};

const API_SNAKE_ALIASES_TO_CHART_NAME: Record<string, string> = {};

const API_SNAKE_TO_CHART_NAME: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(CHART_NAME_TO_API_SNAKE).map(([chartName, apiSnake]) => [
      apiSnake,
      chartName,
    ]),
  ),
  ...API_SNAKE_ALIASES_TO_CHART_NAME,
};

function chartNameToApiSnakeBases(chartName: string): string[] {
  const primary = CHART_NAME_TO_API_SNAKE[chartName] ?? chartName.toLowerCase();
  const aliases = Object.entries(API_SNAKE_ALIASES_TO_CHART_NAME)
    .filter(([, name]) => name === chartName)
    .map(([alias]) => alias);

  return [primary, ...aliases];
}

function apiBaseToChartName(apiBase: string): string {
  return API_SNAKE_TO_CHART_NAME[apiBase] ?? apiBase;
}

function buildTelemetryKeyLabelMap(): Record<string, string> {
  const chartItems = [
    ...CHARTS_MAPPING.vapor,
    ...CHARTS_MAPPING.air.airFlow,
    ...CHARTS_MAPPING.electric,
    ...CHARTS_MAPPING.refrigerantCycle,
    ...CHARTS_MAPPING.chillerWaterLoop,
    ...CHARTS_MAPPING.chillerAirChart,
    ...CHARTS_MAPPING.chillerElectric,
  ];

  const map: Record<string, string> = {
    pulse_id: "Pulse ID",
    totalAmps: "Total Amps",
    ...Object.fromEntries(
      chartItems.map((item) => [String(item.value), item.label]),
    ),
    ...Object.fromEntries(
      allOptionsLabels.map((option) => [option.value, option.label]),
    ),
    ...EQUIPMENT.callCycleLabel,
  };

  for (const option of allOptionsLabels) {
    if (option.value === "volts-1" || option.value === "amps-1") {
      const baseKey = option.value.split("-")[0];

      map[baseKey] = option.label;
    }
  }

  for (const [telemetryKey, label] of Object.entries(map)) {
    const circuitMatch = telemetryKey.match(/^(.+)-(\d+)$/);

    if (!circuitMatch) {
      continue;
    }

    const [, chartName, circuit] = circuitMatch;

    for (const apiBase of chartNameToApiSnakeBases(chartName)) {
      map[`${apiBase}_${circuit}`] = label;
    }
  }

  return map;
}

const TELEMETRY_KEY_LABELS = buildTelemetryKeyLabelMap();

/**
 * API key_telemetry keys end with _{circuit} (e.g. spc_1, slcsuper_heat_2, amps_3).
 * Charts use {name}-{circuit} (e.g. spc-1, SLCSuperHeat-2, amps-3).
 */
export function normalizeTelemetryKey(key: string): string {
  if (key.includes("-")) {
    return key;
  }

  const circuitMatch = key.match(/^(.+)_(\d+)$/);

  if (!circuitMatch) {
    return key;
  }

  const [, apiBase, circuit] = circuitMatch;
  const chartBase = apiBaseToChartName(apiBase);

  return `${chartBase}-${circuit}`;
}

function extractCircuitNumber(key: string): string | null {
  const circuitMatch = key.match(/[-_](\d+)$/);

  return circuitMatch?.[1] ?? null;
}

export function getTelemetryKeyFullLabel(key: string): string | null {
  const normalizedKey = normalizeTelemetryKey(key);
  const baseKey = normalizedKey.split("-")[0];
  const circuit =
    extractCircuitNumber(normalizedKey) ?? extractCircuitNumber(key);

  let label: string | undefined;

  if (circuit) {
    const circuitOneLabel =
      TELEMETRY_KEY_LABELS[`${baseKey}-1`] ?? TELEMETRY_KEY_LABELS[baseKey];

    if (circuitOneLabel) {
      label = circuitOneLabel?.replace(/\s+\d+$/, "");
    } else {
      const directLabel =
        TELEMETRY_KEY_LABELS[key] ?? TELEMETRY_KEY_LABELS[normalizedKey];

      label = directLabel?.replace(/\s+\d+$/, "");
    }
  } else {
    label =
      TELEMETRY_KEY_LABELS[key] ??
      TELEMETRY_KEY_LABELS[normalizedKey] ??
      TELEMETRY_KEY_LABELS[`${baseKey}-1`] ??
      TELEMETRY_KEY_LABELS[baseKey];
  }

  if (!label || label === key) {
    return null;
  }

  if (circuit) {
    return `${label} ${circuit}`;
  }

  return label;
}
