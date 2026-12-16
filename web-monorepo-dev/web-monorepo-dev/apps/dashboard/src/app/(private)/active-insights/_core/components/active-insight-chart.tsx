"use client";

import { Button, ControlledLineChart } from "@nclarity/ui";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useActiveInsightChartLegendVisibility } from "../hooks/useActiveInsightChartLegendVisibility";
import { ActiveInsightChartCircuitMenu } from "./active-insight-chart-circuit-menu";
import { ActiveInsightChartLegendMenu } from "./active-insight-chart-legend-menu";
import {
  InsightChartType,
  buildDefaultSelectedCircuitsSet,
} from "./active-insight-chart.helpers";
import { ChartViewConfig, ChartViews } from "./chart-views";
import { useActiveInsightChart } from "./useActiveInsightChart";

type ChartTypeTabsProps = {
  activeType: InsightChartType;
  chartViews: ChartViews;
  onChartTypeChange: (type: InsightChartType) => void;
};

function ChartTypeTabs({
  activeType,
  chartViews,
  onChartTypeChange,
}: ChartTypeTabsProps) {
  const tabs = Object.entries(chartViews) as [
    InsightChartType,
    ChartViewConfig,
  ][];

  return (
    <div
      className="mr-auto flex flex-wrap items-center gap-1.5"
      role="tablist"
      aria-label="Telemetry chart type"
    >
      {tabs.map(([type, view]) => (
        <Button
          key={type}
          type="button"
          role="tab"
          aria-selected={activeType === type}
          variant={activeType === type ? "filled" : "outlined"}
          size="small"
          className="min-w-[72px] shrink-0 whitespace-nowrap"
          onClick={() => onChartTypeChange(type)}
        >
          {view.label}
        </Button>
      ))}
    </div>
  );
}

type Props = {
  equipmentId: string;
  equipmentProfileId?: string;
  occurredAtMs: number;
  timezone: string;
  compressorCount?: number | 1;
};

export function ActiveInsightChart({
  equipmentId,
  equipmentProfileId,
  occurredAtMs,
  timezone,
  compressorCount,
}: Props) {
  const {
    chartType,
    setChartType,
    chartViews,
    activeView,
    chartOptions,
    isLoading,
    isValidTime,
    resolvedCircuitCount,
  } = useActiveInsightChart({
    equipmentId,
    equipmentProfileId,
    occurredAtMs,
    timezone,
    compressorCount,
  });

  const [selectedCircuits, setSelectedCircuits] = useState(() =>
    buildDefaultSelectedCircuitsSet(),
  );

  useEffect(() => {
    setSelectedCircuits(buildDefaultSelectedCircuitsSet());
  }, [resolvedCircuitCount, equipmentId]);

  const circuitOptions = useMemo(
    () =>
      Array.from({ length: resolvedCircuitCount }, (_, index) => ({
        value: index + 1,
        label: `Circuit ${index + 1}`,
      })),
    [resolvedCircuitCount],
  );

  const toggleCircuit = useCallback((circuit: number) => {
    setSelectedCircuits((previous) => {
      const next = new Set(previous);

      if (next.has(circuit)) {
        if (next.size <= 1) {
          return previous;
        }

        next.delete(circuit);
      } else {
        next.add(circuit);
      }

      return next;
    });
  }, []);

  const effectiveDefaultVisibleSeries = useMemo(
    () => activeView.resolveDefaultVisibleSeries(selectedCircuits),
    [activeView, selectedCircuits],
  );

  const { legendItems, toggleLegend, visibleSeries } =
    useActiveInsightChartLegendVisibility({
      defaultVisibleSeries: effectiveDefaultVisibleSeries,
      circuitIndependentKeys: activeView.circuitIndependentKeys,
      series: chartOptions.series,
      selectedCircuits,
    });

  const showCircuitSelector = resolvedCircuitCount > 1;

  if (!isValidTime) {
    return (
      <div
        className="flex w-full items-center justify-center rounded-lg border border-solid border-neutral-200 bg-neutral-50 px-4 text-sm text-black/50"
        style={{ height: 220 }}
      >
        Chart unavailable — fault occurrence time is missing or invalid.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className="w-full animate-pulse rounded-lg bg-gray-100"
        style={{ height: 220 }}
      />
    );
  }

  return (
    <div
      // ChartSkeleton's header is a fixed 12-column split (title 3, controls 9),
      // which is too tight for this pane's tabs + circuit + legend menus. The
      // overrides are scoped here so the equipment charts keep the grid header.
      className="active-insight-chart relative w-full min-w-0 overflow-hidden rounded-lg border border-solid border-neutral-200 bg-white p-3 [&_.bg-white.px-2]:px-0 [&_.grid-cols-12>div]:min-w-0 [&_.grid-cols-12>div]:flex-1 [&_.grid-cols-12>div]:flex-wrap [&_.grid-cols-12>div]:gap-y-1.5 [&_.grid-cols-12>h3]:shrink-0 [&_.grid-cols-12]:flex [&_.grid-cols-12]:flex-wrap [&_.grid-cols-12]:gap-x-3 [&_.grid-cols-12]:gap-y-2 [&_[style*='height']]:!h-[var(--active-insight-chart-height)] [&_[style*='height']]:!max-h-[var(--active-insight-chart-height)]"
      style={
        {
          "--active-insight-chart-height": `220px`,
        } as React.CSSProperties
      }
    >
      <ControlledLineChart
        key={`insight-chart-${equipmentId}-${occurredAtMs}-${chartType}-${resolvedCircuitCount}`}
        options={chartOptions}
        visibleSeries={visibleSeries}
        title="Telemetry"
        TimeSelector={
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-2 gap-y-1.5">
            <ChartTypeTabs
              activeType={chartType}
              chartViews={chartViews}
              onChartTypeChange={setChartType}
            />
            {/* Kept in one group so the two menus wrap together, never split across rows. */}
            <div className="flex shrink-0 items-center gap-1.5">
              {showCircuitSelector ? (
                <ActiveInsightChartCircuitMenu
                  circuitOptions={circuitOptions}
                  selectedCircuits={selectedCircuits}
                  onToggle={toggleCircuit}
                />
              ) : null}
              <ActiveInsightChartLegendMenu
                legendItems={legendItems}
                onToggle={toggleLegend}
              />
            </div>
          </div>
        }
        onChartDownload={async (chart) => {
          // Temporarily show the chart's native legend so it is captured in the export.
          await chart.updateDelta({ legend: { enabled: true } });
          await chart.waitForUpdate();

          await chart.download({ fileName: "equipment-telemetry" });

          // Restore the hidden legend state.
          await chart.updateDelta({ legend: { enabled: false } });
          await chart.waitForUpdate();
        }}
      />
    </div>
  );
}
