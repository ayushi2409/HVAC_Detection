import { convertTelemetryRecord, type MeasureMeta } from "@nclarity/shared";
import { TSDB } from "@nclarityai/contracts";

import {
  AgChartData,
  toAgChartData,
} from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import { TOTAL_AMPS_KEY } from "./active-insight-chart.helpers";

function computeTotalAmps(record: Record<string, unknown>): number | null {
  const ampValues = [1, 2, 3]
    .map((line) => record[`amps-${line}`])
    .filter((value): value is number => typeof value === "number");

  if (!ampValues.length) {
    return null;
  }

  return ampValues.reduce((sum, value) => sum + value, 0);
}

export function mapTelemetryRecords(
  records: Array<TSDB.TelemetryRecord & { noCall?: boolean }>,
  timezone: string,
  measureByFieldKey: Map<string, MeasureMeta>,
  options?: { includeTotalAmps?: boolean; deriveNoCall?: boolean },
): AgChartData[] {
  return records.map((record) => {
    const normalized = {
      ...record,
      callForCool: !!record.callForCool,
      callForHeat: !!record.callForHeat,
      noCall:
        options?.deriveNoCall === false
          ? !!record.noCall
          : record.noCall ?? (!record.callForCool && !record.callForHeat),
    };

    const convertedToFahrenheit = convertTelemetryRecord(
      normalized,
      measureByFieldKey,
    );

    const chartData = toAgChartData(
      convertedToFahrenheit as TSDB.TelemetryRecord & { noCall: boolean },
      timezone,
    );

    if (!options?.includeTotalAmps) {
      return chartData;
    }

    const totalAmps = computeTotalAmps(
      convertedToFahrenheit as Record<string, unknown>,
    );

    if (!totalAmps) {
      return chartData;
    }

    return {
      ...chartData,
      [TOTAL_AMPS_KEY]: totalAmps,
    } as AgChartData;
  });
}
