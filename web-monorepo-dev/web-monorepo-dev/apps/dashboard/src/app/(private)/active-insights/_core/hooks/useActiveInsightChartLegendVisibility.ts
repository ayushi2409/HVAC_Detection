import type { SeriesOptions } from "@nclarity/ui";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { AgChartData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import {
  getSeriesCircuit,
  isSeriesInSelectedCircuits,
} from "../components/active-insight-chart.helpers";

function buildDefaultVisibility(defaultVisibleSeries: string[]) {
  const defaultVisibility: Record<string, boolean> = {
    callForCool: true,
    callForHeat: true,
    noCall: true,
    pc: true,
  };

  defaultVisibleSeries.forEach((value) => {
    defaultVisibility[value] = true;
  });

  return defaultVisibility;
}

function applyCircuitVisibility(
  visibility: Record<string, boolean>,
  series: SeriesOptions<AgChartData>[],
  selectedCircuits: ReadonlySet<number>,
  defaultVisibleSeries: string[],
  circuitIndependentKeys: ReadonlySet<string>,
): Record<string, boolean> {
  const nextVisibility = { ...visibility };
  let changed = false;

  for (const item of series) {
    if (!("yKey" in item) || typeof item.yKey !== "string") {
      continue;
    }

    if (circuitIndependentKeys.has(item.yKey)) {
      continue;
    }

    const circuit = getSeriesCircuit(item.yKey);

    if (circuit === null) {
      continue;
    }

    if (!selectedCircuits.has(circuit) && nextVisibility[item.yKey] !== false) {
      nextVisibility[item.yKey] = false;
      changed = true;
    }
  }

  for (const key of defaultVisibleSeries) {
    if (nextVisibility[key] !== true) {
      nextVisibility[key] = true;
      changed = true;
    }
  }

  return changed ? nextVisibility : visibility;
}

type UseActiveInsightChartLegendVisibilityProps = {
  defaultVisibleSeries: string[];
  circuitIndependentKeys: ReadonlySet<string>;
  series: SeriesOptions<AgChartData>[] | undefined;
  selectedCircuits: ReadonlySet<number>;
};

export function useActiveInsightChartLegendVisibility(
  props: UseActiveInsightChartLegendVisibilityProps,
) {
  const {
    defaultVisibleSeries,
    circuitIndependentKeys,
    series,
    selectedCircuits,
  } = props;

  const defaultVisibility = useMemo(
    () => buildDefaultVisibility(defaultVisibleSeries),
    [defaultVisibleSeries],
  );

  const [visibility, setVisibility] =
    useState<Record<string, boolean>>(defaultVisibility);

  useEffect(() => {
    setVisibility(defaultVisibility);
  }, [defaultVisibility]);

  useEffect(() => {
    if (!series?.length) {
      return;
    }

    setVisibility((previous) =>
      applyCircuitVisibility(
        previous,
        series,
        selectedCircuits,
        defaultVisibleSeries,
        circuitIndependentKeys,
      ),
    );
  }, [circuitIndependentKeys, defaultVisibleSeries, selectedCircuits, series]);

  const toggleLegend = useCallback((key: string) => {
    setVisibility((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  }, []);

  const isVisible = useCallback(
    (key: string) => {
      return visibility[key] ?? defaultVisibleSeries.includes(key);
    },
    [defaultVisibleSeries, visibility],
  );

  const visibleSeries = useMemo(
    () =>
      Object.entries(visibility)
        .filter(([, visible]) => visible)
        .map(([key]) => key),
    [visibility],
  );

  const legendItems = useMemo(
    () =>
      (series ?? [])
        .filter(
          (item): item is SeriesOptions<AgChartData> & { yKey: string } =>
            "yKey" in item && typeof item.yKey === "string",
        )
        .filter((item) =>
          isSeriesInSelectedCircuits(
            item.yKey,
            selectedCircuits,
            circuitIndependentKeys,
          ),
        )
        .map((item) => ({
          key: item.yKey,
          label: String(
            "yName" in item && item.yName != null ? item.yName : item.yKey,
          ),
          visible: isVisible(item.yKey),
        })),
    [circuitIndependentKeys, isVisible, selectedCircuits, series],
  );

  return {
    legendItems,
    toggleLegend,
    visibleSeries,
  };
}
