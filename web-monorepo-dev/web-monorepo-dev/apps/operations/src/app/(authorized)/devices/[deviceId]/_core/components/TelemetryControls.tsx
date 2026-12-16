"use client";

import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@nclarity/ui";
import { ArrowDownTrayIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { TimeSelector } from "../selectors/TimeSelector";
import { TelemetryCustomRangeLabel } from "../selectors/date-selector";
import { useTelemetryStore, type TelemetryViewMode } from "../store/telemetry";

function sanitizeFilenameSegment(segment: string): string {
  return segment.replace(/[/\\?%*:|"<>]/g, "-").trim() || "device";
}

export function TelemetryControls() {
  const [isExporting, setIsExporting] = useState(false);
  const params = useParams<{ deviceId: string }>();
  const deviceId = params.deviceId;
  const {
    telemetryViewMode,
    setTelemetryViewMode,
    telemetryHistoryGridApi,
    selectedMeasureIds,
    startDate,
    endDate,
  } = useTelemetryStore(
    useShallow((s) => ({
      telemetryViewMode: s.telemetryViewMode,
      setTelemetryViewMode: s.setTelemetryViewMode,
      telemetryHistoryGridApi: s.telemetryHistoryGridApi,
      selectedMeasureIds: s.selectedMeasureIds,
      startDate: s.startDate,
      endDate: s.endDate,
    })),
  );

  const canExport = selectedMeasureIds.length > 0 && !isExporting;

  const handleExportCsv = useCallback(() => {
    if (!telemetryHistoryGridApi || selectedMeasureIds.length === 0) return;
    setIsExporting(true);
    window.setTimeout(() => {
      try {
        const startDay =
          startDate.toISODate() ?? startDate.toFormat("yyyy-MM-dd");
        const endDay = endDate.toISODate() ?? endDate.toFormat("yyyy-MM-dd");
        const filename = `${sanitizeFilenameSegment(
          deviceId,
        )}_${startDay}_to_${endDay}.csv`;

        telemetryHistoryGridApi.exportDataAsCsv({ fileName: filename });
      } finally {
        setIsExporting(false);
      }
    }, 0);
  }, [
    endDate,
    deviceId,
    selectedMeasureIds.length,
    startDate,
    telemetryHistoryGridApi,
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="outlined"
          size="small"
          disabled={!canExport || isExporting}
          className="h-8 rounded-md border border-solid !border-gray-300 border-gray-300 text-sm text-gray-700"
          onClick={handleExportCsv}
        >
          {isExporting ? (
            <React.Fragment>
              <ArrowPathIcon
                aria-hidden
                className="h-5 w-5 shrink-0 animate-spin"
              />
              Exporting…
            </React.Fragment>
          ) : (
            <React.Fragment>
              Export
              <ArrowDownTrayIcon className="h-5 w-5" />
            </React.Fragment>
          )}
        </Button>
        <TimeSelector />
        <Tabs
          value={telemetryViewMode}
          className="w-auto"
          onValueChange={(v) => setTelemetryViewMode(v as TelemetryViewMode)}
        >
          <TabsList className="flex h-9 gap-0 overflow-hidden rounded-md border border-solid border-gray-300 bg-white p-0 [&>button]:h-full [&>button]:min-h-0 [&>button]:flex-1 [&>button]:!px-3 [&>button]:!py-0">
            <TabsTrigger
              value="table"
              className="h-full rounded-none border-r border-solid border-gray-300 text-sm text-gray-500 hover:!bg-[#7DAF4B] hover:!text-gray-50 data-[state=active]:!bg-[#7DAF4B] data-[state=active]:!text-gray-50 data-[state=active]:after:hidden"
            >
              Table
            </TabsTrigger>
            <TabsTrigger
              value="chart"
              className="h-full rounded-none text-sm text-gray-500 hover:!bg-[#7DAF4B] hover:!text-gray-50 data-[state=active]:!bg-[#7DAF4B] data-[state=active]:!text-gray-50 data-[state=active]:after:hidden"
            >
              Chart
            </TabsTrigger>
          </TabsList>
          <TabsContent value="table" className="mt-0 hidden" />
          <TabsContent value="chart" className="mt-0 hidden" />
        </Tabs>
      </div>
      <TelemetryCustomRangeLabel />
    </div>
  );
}
