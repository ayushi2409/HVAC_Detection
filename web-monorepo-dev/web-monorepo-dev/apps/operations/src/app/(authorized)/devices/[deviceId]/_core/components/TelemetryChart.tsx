"use client";

import { convertTelemetryRecord, type TelemetryRecord } from "@nclarity/shared";
import { LineChartSimplified } from "@nclarity/ui";
import { DateTime } from "luxon";
import { useCallback, useMemo, useRef } from "react";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
import { useTelemetryHistoryQuery } from "../queries/useTelemetryHistoryQuery";
import { setDatesAndRange, useTelemetryStore } from "../store/telemetry";
import { buildTelemetryChartOptions } from "../utils/buildTelemetryChartOptions";
import { TelemetryEmptyState } from "./TelemetryEmptyState";

type TelemetryChartProps = {
  deviceId: string;
  measures?: MeasureItem[];
};

export function TelemetryChart({
  deviceId,
  measures = [],
}: TelemetryChartProps) {
  const selectedMeasureKeys = useTelemetryStore((s) => s.selectedMeasureIds);
  const startDate = useTelemetryStore((s) => s.startDate);
  const endDate = useTelemetryStore((s) => s.endDate);
  const telemetryQuery = useTelemetryHistoryQuery(
    deviceId,
    selectedMeasureKeys,
  );

  const measureByKey = useMemo(
    () => new Map(measures.map((m) => [m.key, m])),
    [measures],
  );

  const convertRecord = useCallback(
    (record: TelemetryRecord) => convertTelemetryRecord(record, measureByKey),
    [measureByKey],
  );

  const convertedData = useMemo(
    () => (telemetryQuery.data ?? []).map(convertRecord),
    [telemetryQuery.data, convertRecord],
  );

  const dataRef = useRef<TelemetryRecord[]>([]);
  const loadingRef = useRef(false);

  dataRef.current = convertedData;
  loadingRef.current = telemetryQuery.isLoading;

  const getData = useCallback((): Promise<TelemetryRecord[]> => {
    if (!loadingRef.current) {
      return Promise.resolve(dataRef.current);
    }

    return new Promise<TelemetryRecord[]>((resolve) => {
      const id = setInterval(() => {
        if (!loadingRef.current) {
          clearInterval(id);
          resolve(dataRef.current);
        }
      }, 50);
    });
  }, []);

  const handleZoom = useCallback(
    (start: DateTime, end: DateTime) => setDatesAndRange(start, end, "custom"),
    [],
  );

  const chartOptions = useMemo(
    () =>
      buildTelemetryChartOptions(
        convertedData,
        selectedMeasureKeys,
        measures,
        getData,
        handleZoom,
      ),
    [convertedData, selectedMeasureKeys, measures, getData, handleZoom],
  );

  if (selectedMeasureKeys.length === 0) {
    return <TelemetryEmptyState view="chart" />;
  }

  return (
    <div className="mt-4 min-w-0 flex-1 overflow-hidden rounded-lg border border-gray-200">
      <LineChartSimplified
        key={`${startDate.toISO()}-${endDate.toISO()}`}
        options={chartOptions}
      />
    </div>
  );
}
