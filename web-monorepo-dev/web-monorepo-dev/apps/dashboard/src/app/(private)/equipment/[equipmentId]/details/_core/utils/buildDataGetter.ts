import {
  convertTelemetryRecord,
  determineBucket,
  useTimeSelectorStore as useSharedStore,
  type MeasureMeta,
} from "@nclarity/shared";
import { ChartMapping, TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";

import { ChartItem } from "@/app/(private)/equipment/[equipmentId]/details/_core/factory";
import { TelemetryService } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { useTimeSelectorStore as useDashboardStore } from "@/app/(private)/equipment/[equipmentId]/details/_core/store";
import {
  AgChartData,
  toAgChartData,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";

/**
 * Keys where the full value (e.g. "oadb-1") is the measure key,
 * rather than the base before the dash.
 */
const SPLIT_EXCEPTIONS = [
  "oadb-1",
  "oarh-1",
  "radb-1",
  "rarh-1",
  "sadb-1",
  "sarh-1",
  "madb-1",
  "marh-1",
];

/**
 * Builds a Map from field-level keys (e.g. "sltc1-1") to the matching
 * MeasureMeta, handling the dashboard's key-resolution logic.
 */
export function buildMeasureByFieldKey(
  chartItems: ChartItem[],
  measuresMeta: MeasureMeta[],
): Map<string, MeasureMeta> {
  const metaByKey = new Map(measuresMeta.map((m) => [m.key, m]));
  const result = new Map<string, MeasureMeta>();

  for (const item of chartItems) {
    const resolvedKey = SPLIT_EXCEPTIONS.includes(item.value)
      ? item.value
      : item.value.split("-")[0];
    const meta = metaByKey.get(resolvedKey);

    if (meta) {
      result.set(item.value, meta);
    }
  }

  return result;
}

type FluxQueryBuilder = (params: {
  from: DateTime;
  to: DateTime;
  bucket: string;
  measures: string[];
  equipmentId: string;
}) => string;

type OptionalFluxQueryBuilder = (params: {
  from: DateTime;
  to: DateTime;
  bucket?: string;
  measures?: string[];
  equipmentId: string;
}) => string;

export function useGetDataGetter(params: {
  equipmentId: string;
  fluxQueryBuilder: FluxQueryBuilder;
  chartItems: ChartItem[];
  measuresMeta: ChartMapping[keyof ChartMapping][];
  measureKeys: string[];
  timezone: string | null;
}): (params: {
  from: DateTime;
  to: DateTime;
  bucket: string;
}) => Promise<AgChartData[]> {
  const {
    equipmentId,
    fluxQueryBuilder,
    chartItems,
    measuresMeta,
    measureKeys,
    timezone,
  } = params;

  const searchParams = useSearchParams();
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const { hasManualChange, setDatesAndBucket: setDashboardDates } =
    useDashboardStore();
  const { setDatesAndBucket: setSharedDates } = useSharedStore();

  useEffect(() => {
    if (fromParam && toParam && !hasManualChange) {
      const startDateTime = DateTime.fromISO(fromParam);
      const endDateTime = DateTime.fromISO(toParam);
      const diff = endDateTime.diff(startDateTime, ["days", "hours"]);
      const bucket = determineBucket(diff);

      setDashboardDates(
        startDateTime,
        endDateTime,
        bucket.bucket,
        bucket.granularity,
      );
      setSharedDates(
        startDateTime,
        endDateTime,
        bucket.bucket,
        bucket.granularity,
      );
    }
  }, [fromParam, toParam, hasManualChange, setDashboardDates, setSharedDates]);

  const measureByFieldKey = useMemo(
    () => buildMeasureByFieldKey(chartItems, measuresMeta),
    [chartItems, measuresMeta],
  );

  return useCallback(
    async (params: { from: DateTime; to: DateTime; bucket: string }) => {
      const { from, to, bucket } = params;

      const fluxQuery = fluxQueryBuilder({
        measures: measureKeys,
        equipmentId,
        from,
        to,
        bucket,
      });

      const response = await TelemetryService.getTelemetryWithQuery<
        TSDB.TelemetryRecord & {
          noCall: boolean;
        }
      >(fluxQuery);
      const records = response.map((record) => {
        const converted = convertTelemetryRecord(record, measureByFieldKey);

        const convertedToChartData = toAgChartData(
          converted as TSDB.TelemetryRecord & {
            noCall: boolean;
          },
          timezone,
        );

        return convertedToChartData;
      });

      return records;
    },
    [equipmentId, fluxQueryBuilder, measureByFieldKey, measureKeys, timezone],
  );
}

export function useGetAirSideDataGetter(params: {
  equipmentId: string;
  telemetryQueryBuilder: FluxQueryBuilder;
  pelicanQueryBuilder: OptionalFluxQueryBuilder;
  chartItems: ChartItem[];
  measuresMeta: ChartMapping[keyof ChartMapping][];
  telemetryKeys: string[];
  timezone: string | null;
}): (params: {
  from: DateTime;
  to: DateTime;
  bucket: string;
}) => Promise<AgChartData[]> {
  const {
    equipmentId,
    telemetryQueryBuilder,
    pelicanQueryBuilder,
    telemetryKeys,
    timezone,
  } = params;

  const searchParams = useSearchParams();
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const { hasManualChange, setDatesAndBucket: setDashboardDates } =
    useDashboardStore();
  const { setDatesAndBucket: setSharedDates } = useSharedStore();

  const airMeasureByFieldKey = useMemo(
    () => buildMeasureByFieldKey(params.chartItems, params.measuresMeta),
    [params.chartItems, params.measuresMeta],
  );

  useEffect(() => {
    if (fromParam && toParam && !hasManualChange) {
      const startDateTime = DateTime.fromISO(fromParam);
      const endDateTime = DateTime.fromISO(toParam);
      const diff = endDateTime.diff(startDateTime, ["days", "hours"]);
      const bucket = determineBucket(diff);

      setDashboardDates(
        startDateTime,
        endDateTime,
        bucket.bucket,
        bucket.granularity,
      );
      setSharedDates(
        startDateTime,
        endDateTime,
        bucket.bucket,
        bucket.granularity,
      );
    }
  }, [fromParam, toParam, hasManualChange, setDashboardDates, setSharedDates]);

  return useCallback(
    async ({
      from,
      to,
      bucket,
    }: {
      from: DateTime;
      to: DateTime;
      bucket: string;
    }) => {
      const telemetryQuery = telemetryQueryBuilder({
        measures: telemetryKeys,
        equipmentId,
        from,
        to,
        bucket,
      });
      const pelicanQuery = pelicanQueryBuilder({ equipmentId, from, to });

      const [telemetryResponse, pelicanResponse] = await Promise.all([
        TelemetryService.getTelemetryWithQuery<
          TSDB.TelemetryRecord & { noCall: boolean }
        >(telemetryQuery),
        TelemetryService.getTelemetryWithQuery<
          TSDB.TelemetryRecord & {
            spaceTemp: number;
            humidity: number;
            heatSetting: number;
            coolSetting: number;
          }
        >(pelicanQuery),
      ]);

      // Handle case where there's no telemetry data
      if (telemetryResponse.length === 0) {
        // If no telemetry, use Pelican data as the base timeline
        if (pelicanResponse.length === 0) {
          return [];
        }

        return pelicanResponse.map((pelicanPoint) => {
          const combined = {
            ...pelicanPoint,
            callForCool: false, // No telemetry data, assume no calls
            callForHeat: false,
            noCall: true,
            spaceTemp: pelicanPoint.spaceTemp,
            humidity:
              pelicanPoint.humidity === 0 ? undefined : pelicanPoint.humidity,
            heatSetting: pelicanPoint.heatSetting,
            coolSetting: pelicanPoint.coolSetting,
          } as TSDB.TelemetryRecord & {
            callForCool: boolean;
            callForHeat: boolean;
            noCall: boolean;
            spaceTemp?: number;
            humidity?: number;
            heatSetting?: number;
            coolSetting?: number;
          };

          const converted = convertTelemetryRecord(
            combined,
            airMeasureByFieldKey,
          );

          const convertedToChartData = toAgChartData(
            converted as TSDB.TelemetryRecord & {
              noCall: boolean;
              spaceTemp: number;
              humidity: number;
              heatSetting: number;
              coolSetting: number;
            },
          );

          return {
            ...convertedToChartData,
            thermostat_spaceTemp: combined.spaceTemp,
            thermostat_humidity: combined.humidity,
            thermostat_heatSetting: combined.heatSetting,
            thermostat_coolSetting: combined.coolSetting,
          } as AgChartData;
        });
      }

      const telemetryMap = new Map(telemetryResponse.map((r) => [r._time, r]));

      const telemetryTimes = telemetryResponse
        .map((r) => r._time)
        .sort((a, b) => +new Date(a) - +new Date(b));

      const mergedRecords = telemetryTimes.map((time) => {
        const tMs = +new Date(time);
        const telemetryPoint = telemetryMap.get(time);

        let closestPelican: (typeof pelicanResponse)[0] | undefined;
        let minTimeDiff = Infinity;

        pelicanResponse.forEach((pelicanPoint) => {
          const pelicanMs = +new Date(pelicanPoint._time);
          const timeDiff = Math.abs(pelicanMs - tMs);

          if (timeDiff < minTimeDiff && timeDiff <= 15 * 60 * 1000) {
            minTimeDiff = timeDiff;
            closestPelican = pelicanPoint;
          }
        });

        const combined = {
          ...telemetryPoint,
          ...closestPelican,
          _time: time,
          callForCool: !!telemetryPoint?.callForCool,
          callForHeat: !!telemetryPoint?.callForHeat,
          noCall: !telemetryPoint?.callForCool && !telemetryPoint?.callForHeat,
          spaceTemp: closestPelican?.spaceTemp,
          humidity:
            closestPelican?.humidity === 0
              ? undefined
              : closestPelican?.humidity,
          heatSetting: closestPelican?.heatSetting,
          coolSetting: closestPelican?.coolSetting,
        } as TSDB.TelemetryRecord & {
          callForCool: boolean;
          callForHeat: boolean;
          noCall: boolean;
          spaceTemp?: number;
          humidity?: number;
          heatSetting?: number;
          coolSetting?: number;
        };

        const converted = convertTelemetryRecord(
          combined,
          airMeasureByFieldKey,
        );

        const convertedToChartData = toAgChartData(
          converted as TSDB.TelemetryRecord & {
            noCall: boolean;
            spaceTemp: number;
            humidity: number;
            heatSetting: number;
            coolSetting: number;
          },
          timezone,
        );

        return {
          ...convertedToChartData,
          thermostat_spaceTemp: combined.spaceTemp,
          thermostat_humidity: combined.humidity,
          thermostat_heatSetting: combined.heatSetting,
          thermostat_coolSetting: combined.coolSetting,
        } as AgChartData;
      });

      return mergedRecords;
    },
    [
      telemetryQueryBuilder,
      telemetryKeys,
      equipmentId,
      pelicanQueryBuilder,
      airMeasureByFieldKey,
      timezone,
    ],
  );
}
