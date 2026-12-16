"use client";

import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
import { useTelemetryStore } from "../store/telemetry";
import { TelemetryChart } from "./TelemetryChart";
import { TelemetryHistoryTable } from "./TelemetryHistoryTable";

type TelemetryContentPanelProps = {
  deviceId: string;
  telemetryMeasures: MeasureItem[];
};

export function TelemetryContentPanel({
  deviceId,
  telemetryMeasures,
}: TelemetryContentPanelProps) {
  const telemetryViewMode = useTelemetryStore((s) => s.telemetryViewMode);

  return (
    <div className="min-w-0">
      <div className={telemetryViewMode === "table" ? "hidden" : undefined}>
        <TelemetryChart deviceId={deviceId} measures={telemetryMeasures} />
      </div>
      <div className={telemetryViewMode === "chart" ? "hidden" : undefined}>
        <TelemetryHistoryTable
          deviceId={deviceId}
          telemetryMeasures={telemetryMeasures}
        />
      </div>
    </div>
  );
}
