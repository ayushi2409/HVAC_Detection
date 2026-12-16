import type { MeasureMeta } from "@nclarity/shared";
import { TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import {
  CHARTS_MAPPING,
  ChartItem,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import {
  getChillerWaterLoopChartFluxQuery,
  getElectricChartFluxQuery,
  getTelemetryAirQuery,
  getVaporChartFluxQuery,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import { AgChartData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { EXCLUDED_INSIGHT_MEASURE_KEYS } from "../insights-helpers";
import {
  EMPTY_CIRCUIT_INDEPENDENT_KEYS,
  InsightChartType,
  TOTAL_AMPS_KEY,
  resolveDefaultVisibleSeriesForCircuits,
} from "./active-insight-chart.helpers";
import { mapTelemetryRecords } from "./chart-mappers";

/**
 * Self-contained description of a single telemetry chart view (Vapor, Air,
 * Electrical, Key Metrics, ...). Each view isolates every moving part:
 *  - which series it plots (`measureKeys`, `chartItems`, `defaultVisibleSeries`)
 *  - how it fetches telemetry (`buildFluxQuery`)
 *  - how it shapes the response for the chart (`mapRecords`)
 *  - how circuit selection applies to it (`circuitIndependentKeys`,
 *    `resolveDefaultVisibleSeries`)
 *
 * Adding or changing a view should only require editing the config object in
 * `buildChartViews` — consumers never branch on the chart type.
 */
export type ChartViewConfig = {
  label: string;
  /** Series keys plotted on the chart. */
  measureKeys: string[];
  chartItems: ChartItem[];
  defaultVisibleSeries: string[];
  circuitIndependentKeys: ReadonlySet<string>;
  buildFluxQuery: (context: FluxQueryContext) => string;
  mapRecords: (context: MapRecordsContext) => AgChartData[];
  resolveDefaultVisibleSeries: (
    selectedCircuits: ReadonlySet<number>,
  ) => string[];
};

export type FluxQueryContext = {
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
};

export type MapRecordsContext = {
  records: Array<TSDB.TelemetryRecord & { noCall?: boolean }>;
  timezone: string;
  measureByFieldKey: Map<string, MeasureMeta>;
};

export type ChartViews = Partial<Record<InsightChartType, ChartViewConfig>>;

const TELEMETRY_REQUEST_CALL_KEYS = ["callForCool", "callForHeat"];

const CHILLER_REQUEST_CALL_KEYS = ["callForCool", "pc", "noCall"];

const getChillerTelemetryFluxQuery = getChillerWaterLoopChartFluxQuery;

type FluxQueryFn = (
  params: FluxQueryContext & { measures: string[] },
) => string;

function makeFluxQueryBuilder(
  fluxQueryFn: FluxQueryFn,
  requestMeasureKeys: string[],
): ChartViewConfig["buildFluxQuery"] {
  return (context) =>
    fluxQueryFn({
      ...context,
      measures: [...requestMeasureKeys, ...TELEMETRY_REQUEST_CALL_KEYS],
    });
}

function makeChillerFluxQueryBuilder(
  requestMeasureKeys: string[],
): ChartViewConfig["buildFluxQuery"] {
  return (context) =>
    getChillerTelemetryFluxQuery({
      ...context,
      measures: [...requestMeasureKeys, ...CHILLER_REQUEST_CALL_KEYS],
    });
}

function makeRecordMapper(options?: {
  includeTotalAmps?: boolean;
  deriveNoCall?: boolean;
}): ChartViewConfig["mapRecords"] {
  return ({ records, timezone, measureByFieldKey }) =>
    mapTelemetryRecords(records, timezone, measureByFieldKey, options);
}

/** Key Metrics view vapor measure bases (per circuit). */
const KEY_METRICS_VAPOR_KEY_BASES = [
  "spc",
  "llpc",
  "SLCSatTemp",
  "LLCSatTemp",
  "LLCSubCooling",
  "SLCSuperHeat",
] as const;

const KEY_METRICS_AIR_MEASURE_KEYS = ["oadb-1", "radb-1", "sadb-1"] as const;

/** Water loop series shown by default in the chiller Key Metrics view. */
const KEY_METRICS_WATER_DEFAULT_KEYS = ["wrt", "wst"] as const;

/** Raw amp lines fetched only to compute Total Amps; never plotted directly. */
const KEY_METRICS_FLUX_ONLY_MEASURE_KEYS = [
  "amps-1",
  "amps-2",
  "amps-3",
] as const;

const KEY_METRICS_CIRCUIT_INDEPENDENT_KEYS = new Set<string>([
  ...KEY_METRICS_AIR_MEASURE_KEYS,
  TOTAL_AMPS_KEY,
]);

const TOTAL_AMPS_CHART_ITEM: ChartItem = {
  label: "Total Amps",
  value: TOTAL_AMPS_KEY as ChartItem["value"],
  color: "#EB0877",
};

const AIR_DELTA_TELEMETRY_KEYS = CHARTS_MAPPING.air.airDelta.map(
  (item) => `${item.name}f`,
);

const AIR_DELTA_CHART_ITEMS: ChartItem[] = CHARTS_MAPPING.air.airDelta.map(
  (item) => ({
    label: item.label,
    value: `${item.name}f` as ChartItem["value"],
    color: item.color,
  }),
);

const AIR_MEASURE_KEYS = [
  ...CHARTS_MAPPING.air.airFlow.map((item) => String(item.value)),
  ...AIR_DELTA_TELEMETRY_KEYS,
];

const ELECTRIC_MEASURE_KEYS = [
  ...CHARTS_MAPPING.electric.map((item) => String(item.value)),
  "watts",
];

/** Drops the per-circuit keys of circuits the equipment does not have. */
function filterKeysToCircuits(
  chartItems: ChartItem[],
  circuitCount: number,
): string[] {
  const circuits = new Set(
    Array.from({ length: circuitCount }, (_, index) => index + 1),
  );

  return chartItems
    .map((item) => String(item.value))
    .filter((value) => {
      const circuitMatch = value.match(/-(\d+)$/);

      if (!circuitMatch) {
        return true;
      }

      return circuits.has(Number(circuitMatch[1]));
    });
}

const OIL_LOOP_MEASURE_KEYS = new Set(["ort", "orp", "ost", "osp"]);

function buildWaterLoopChartItems(hasOilLoop: boolean): ChartItem[] {
  if (hasOilLoop) {
    return CHARTS_MAPPING.chillerWaterLoop;
  }

  return CHARTS_MAPPING.chillerWaterLoop.filter(
    (item) => !OIL_LOOP_MEASURE_KEYS.has(String(item.value)),
  );
}

function buildKeyMetricsVaporMeasureKeys(circuitCount: number): string[] {
  return KEY_METRICS_VAPOR_KEY_BASES.flatMap((base) =>
    Array.from({ length: circuitCount }, (_, index) => `${base}-${index + 1}`),
  );
}

function buildKeyMetricsRequestMeasureKeys(circuitCount: number): string[] {
  return [
    ...buildKeyMetricsVaporMeasureKeys(circuitCount),
    ...KEY_METRICS_AIR_MEASURE_KEYS,
    ...KEY_METRICS_FLUX_ONLY_MEASURE_KEYS,
  ];
}

function buildKeyMetricsMeasureKeys(circuitCount: number): string[] {
  return [
    ...buildKeyMetricsVaporMeasureKeys(circuitCount),
    ...KEY_METRICS_AIR_MEASURE_KEYS,
    TOTAL_AMPS_KEY,
  ];
}

function buildKeyMetricsChartItems(circuitCount: number): ChartItem[] {
  const measureKeySet = new Set([
    ...buildKeyMetricsVaporMeasureKeys(circuitCount),
    ...KEY_METRICS_AIR_MEASURE_KEYS,
    TOTAL_AMPS_KEY,
    ...KEY_METRICS_FLUX_ONLY_MEASURE_KEYS,
  ]);

  const mappedItems = [
    ...CHARTS_MAPPING.vapor,
    ...CHARTS_MAPPING.air.airFlow,
    ...CHARTS_MAPPING.electric,
  ].filter((item) => measureKeySet.has(String(item.value)));

  return [...mappedItems, TOTAL_AMPS_CHART_ITEM];
}

export type BuildChartViewsParams = {
  circuitCount: number;
  isChiller: boolean;
  hasOilLoop: boolean;
};

export function buildChartViews({
  circuitCount,
  isChiller,
  hasOilLoop,
}: BuildChartViewsParams): ChartViews {
  const vaporMeasureKeys = filterKeysToCircuits(
    CHARTS_MAPPING.vapor,
    circuitCount,
  );
  const vaporDefaultVisibleSeries = [
    "llpc-1",
    "spc-1",
    "SLCSatTemp-1",
    "LLCSubCooling-1",
    "SLCSuperHeat-1",
  ];

  const airDefaultVisibleSeries = ["oadb-1", "radb-1", "sadb-1", "deltaTf"];

  const electricDefaultVisibleSeries = [
    "volts-1",
    "volts-2",
    "volts-3",
    "amps-1",
    "amps-2",
    "amps-3",
  ];

  const refrigerantCycleMeasureKeys = filterKeysToCircuits(
    CHARTS_MAPPING.refrigerantCycle,
    circuitCount,
  );
  const refrigerantCycleDefaultVisibleSeries = [
    "llpc-1",
    "spc-1",
    "lltc-1",
    "sltc-1",
  ];

  const waterLoopChartItems = buildWaterLoopChartItems(hasOilLoop);
  const waterLoopMeasureKeys = waterLoopChartItems.map((item) =>
    String(item.value),
  );
  const waterLoopDefaultVisibleSeries = hasOilLoop
    ? ["wrt", "wst", "ort", "ost"]
    : ["wrt", "wst"];

  // Chillers carry their key temperatures on the water/oil loop, so those
  // series (and their legends) belong in Key Metrics alongside the vapor keys.
  const keyMetricsWaterMeasureKeys = isChiller ? waterLoopMeasureKeys : [];
  const keyMetricsMeasureKeys = [
    ...buildKeyMetricsMeasureKeys(circuitCount),
    ...keyMetricsWaterMeasureKeys,
  ];
  const keyMetricsRequestMeasureKeys = [
    ...buildKeyMetricsRequestMeasureKeys(circuitCount),
    ...keyMetricsWaterMeasureKeys,
  ];
  const keyMetricsChartItems = [
    ...buildKeyMetricsChartItems(circuitCount),
    ...(isChiller ? waterLoopChartItems : []),
  ];
  // Water and oil loop series are per unit, not per circuit.
  const keyMetricsCircuitIndependentKeys = new Set<string>([
    ...KEY_METRICS_CIRCUIT_INDEPENDENT_KEYS,
    ...keyMetricsWaterMeasureKeys,
  ]);
  const keyMetricsDefaultVisibleSeries = [
    "spc-1",
    "llpc-1",
    ...KEY_METRICS_AIR_MEASURE_KEYS,
    ...(isChiller ? KEY_METRICS_WATER_DEFAULT_KEYS : []),
  ];

  const views: ChartViews = {};

  if (isChiller) {
    views.refrigerantCycle = {
      label: "Refrigerant Cycle",
      measureKeys: refrigerantCycleMeasureKeys,
      chartItems: CHARTS_MAPPING.refrigerantCycle,
      defaultVisibleSeries: refrigerantCycleDefaultVisibleSeries,
      circuitIndependentKeys: EMPTY_CIRCUIT_INDEPENDENT_KEYS,
      buildFluxQuery: makeChillerFluxQueryBuilder(refrigerantCycleMeasureKeys),
      mapRecords: makeRecordMapper({ deriveNoCall: false }),
      resolveDefaultVisibleSeries: (selectedCircuits) =>
        resolveDefaultVisibleSeriesForCircuits(
          refrigerantCycleDefaultVisibleSeries,
          selectedCircuits,
        ),
    };
    views.waterLoop = {
      label: "Water Loop",
      measureKeys: waterLoopMeasureKeys,
      chartItems: waterLoopChartItems,
      defaultVisibleSeries: waterLoopDefaultVisibleSeries,
      // Water and oil loop series are per unit, not per circuit.
      circuitIndependentKeys: new Set(waterLoopMeasureKeys),
      buildFluxQuery: makeChillerFluxQueryBuilder(waterLoopMeasureKeys),
      mapRecords: makeRecordMapper({ deriveNoCall: false }),
      resolveDefaultVisibleSeries: () => [...waterLoopDefaultVisibleSeries],
    };
  } else {
    views.vapor = {
      label: "Vapor",
      measureKeys: vaporMeasureKeys,
      chartItems: CHARTS_MAPPING.vapor.filter(
        (item) => !EXCLUDED_INSIGHT_MEASURE_KEYS.has(item.value as string),
      ),
      defaultVisibleSeries: vaporDefaultVisibleSeries,
      circuitIndependentKeys: EMPTY_CIRCUIT_INDEPENDENT_KEYS,
      buildFluxQuery: makeFluxQueryBuilder(
        getVaporChartFluxQuery,
        vaporMeasureKeys,
      ),
      mapRecords: makeRecordMapper(),
      resolveDefaultVisibleSeries: (selectedCircuits) =>
        resolveDefaultVisibleSeriesForCircuits(
          vaporDefaultVisibleSeries,
          selectedCircuits,
        ),
    };
  }

  return {
    ...views,
    air: {
      label: "Air",
      measureKeys: AIR_MEASURE_KEYS,
      chartItems: [
        ...CHARTS_MAPPING.air.airFlow.filter(
          (item) => !EXCLUDED_INSIGHT_MEASURE_KEYS.has(item.value as string),
        ),
        ...AIR_DELTA_CHART_ITEMS,
      ],
      defaultVisibleSeries: airDefaultVisibleSeries,
      circuitIndependentKeys: new Set(AIR_MEASURE_KEYS),
      buildFluxQuery: makeFluxQueryBuilder(
        getTelemetryAirQuery,
        AIR_MEASURE_KEYS,
      ),
      mapRecords: makeRecordMapper(),
      resolveDefaultVisibleSeries: () => [...airDefaultVisibleSeries],
    },
    electric: {
      label: "Electrical",
      measureKeys: ELECTRIC_MEASURE_KEYS,
      chartItems: CHARTS_MAPPING.electric.filter(
        (item) => !EXCLUDED_INSIGHT_MEASURE_KEYS.has(item.value as string),
      ),
      defaultVisibleSeries: electricDefaultVisibleSeries,
      circuitIndependentKeys: new Set(ELECTRIC_MEASURE_KEYS),
      buildFluxQuery: makeFluxQueryBuilder(
        getElectricChartFluxQuery,
        ELECTRIC_MEASURE_KEYS,
      ),
      mapRecords: makeRecordMapper(),
      resolveDefaultVisibleSeries: () => [...electricDefaultVisibleSeries],
    },
    keyMetrics: {
      label: "Key Metrics",
      measureKeys: keyMetricsMeasureKeys,
      chartItems: keyMetricsChartItems,
      defaultVisibleSeries: keyMetricsDefaultVisibleSeries,
      circuitIndependentKeys: keyMetricsCircuitIndependentKeys,
      // Chiller telemetry carries `pc`/`noCall` instead of `callForHeat`, so it
      // must go through the chiller query like the other chiller views.
      buildFluxQuery: isChiller
        ? makeChillerFluxQueryBuilder(keyMetricsRequestMeasureKeys)
        : makeFluxQueryBuilder(
            getVaporChartFluxQuery,
            keyMetricsRequestMeasureKeys,
          ),
      mapRecords: makeRecordMapper({
        includeTotalAmps: true,
        ...(isChiller ? { deriveNoCall: false } : {}),
      }),
      resolveDefaultVisibleSeries: (selectedCircuits) => {
        const circuitDependent = keyMetricsDefaultVisibleSeries.filter(
          (key) => !keyMetricsCircuitIndependentKeys.has(key),
        );
        const circuitIndependent = keyMetricsDefaultVisibleSeries.filter(
          (key) => keyMetricsCircuitIndependentKeys.has(key),
        );

        return [
          ...resolveDefaultVisibleSeriesForCircuits(
            circuitDependent,
            selectedCircuits,
          ),
          ...circuitIndependent,
        ];
      },
    },
  };
}
