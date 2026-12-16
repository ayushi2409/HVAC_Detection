import type { SeriesOptions } from "@nclarity/ui";
import { Building, Customer, Equipment, TSDB } from "@nclarityai/contracts";
import { SeriesArearangeOptions, YAxisOptions } from "highcharts";
import { compact } from "lodash";
import { DateTime } from "luxon";

import { AgChartData } from "@/app/(private)/equipment/[equipmentId]/details/_core/utils/buildAgSeries";
import EQUIPMENT from "@/constants/equipment";

export type AllPulseData = {
  equipmentStatus: string;
  pulseID: string;
};

export type PulseStore = {
  pulse: {
    allPulseData: AllPulseData[];
  };
};

export function getBuildingInfo(
  equipment?: Equipment & { building: Building & { customer: Customer } },
) {
  const info = [
    equipment?.pulseId,
    equipment?.building.name,
    equipment?.building.customer.name,
  ];
  const address = [
    equipment?.building.address,
    equipment?.building.city,
    equipment?.building.state,
  ];

  return {
    info: compact(info).join(", "),
    address: compact(address).join(", "),
  };
}

export function sortAirSideSeriesLegends(series: SeriesOptions<AgChartData>[]) {
  const SORTING_ORDER = new Set([
    "callForCool",
    "callForHeat",
    "noCall",
    "oadb-1",
    "radb-1",
    "sadb-1",
    "oawb",
    "rawb",
    "sawb",
    "oarh-1",
    "rarh-1",
    "sarh-1",
    "deltaT",
    "deltaH",
    "estAirflow",
    "oapercent",
    "rapercent",
    "madb-1",
    "marh-1",
  ]);

  const seriesOrdered: SeriesOptions<AgChartData>[] = [];

  SORTING_ORDER.forEach((label) => {
    const foundSeries = series.filter((series) => {
      if ("yKey" in series) {
        return series.yKey?.includes(label);
      }

      return false;
    });

    seriesOrdered.push(...foundSeries);
  });

  return seriesOrdered;
}

export function getAirChartVisibilityStateForLabel(label: string) {
  const VISIBLE_VALUES = ["oadb-1", "radb-1", "sadb-1"];

  const isLabelAVisibleValue =
    VISIBLE_VALUES.findIndex((visibleValue) => label === visibleValue) >= 0;

  return isLabelAVisibleValue;
}

export type CallCycleSeries = SeriesArearangeOptions;
export type CallsCycleSeriesData = {
  coolingCall: CallCycleSeries;
  heatingCall: CallCycleSeries;
  noneCall: CallCycleSeries;
  pumpCommand: CallCycleSeries;
};
export type CallsCycleChartOptions = Highcharts.Options & {
  series: [CallCycleSeries, CallCycleSeries, CallCycleSeries];
  yAxis: [YAxisOptions];
};

export function buildCallCycleSeries(
  telemetryRecords?: TSDB.TelemetryRecord[],
  isChiller?: boolean,
): CallCycleSeries[] {
  if (!telemetryRecords) {
    return [];
  }

  const baseItem: CallCycleSeries = {
    type: "arearange",
    lineWidth: 1,
    fillOpacity: 0.9,
    enableMouseTracking: false,
    boostThreshold: 1,
    animation: false,
    stickyTracking: false,
    shadow: false,
    dataLabels: { style: { textShadow: false } },
    connectNulls: false,
    findNearestPointBy: "xy",
    yAxis: 0,
    crisp: true,
  };

  const heatingCall: CallCycleSeries = {
    ...baseItem,
    name: EQUIPMENT.callCycle.heating.name,
    data: [],
    color: EQUIPMENT.callCycle.heating.color,
  };
  const coolingCall: CallCycleSeries = {
    ...baseItem,
    name: EQUIPMENT.callCycle.cooling.name,
    data: [],
    color: EQUIPMENT.callCycle.cooling.color,
  };
  const noneCall: CallCycleSeries = {
    ...baseItem,
    name: EQUIPMENT.callCycle.none.name,
    data: [],
    color: EQUIPMENT.callCycle.none.color,
  };
  const pumpCommand: CallCycleSeries = {
    ...baseItem,
    name: EQUIPMENT.callCycle.pc.name,
    data: [],
    color: EQUIPMENT.callCycle.pc.color,
  };

  telemetryRecords?.forEach((telemetryRecord) => {
    const time = DateTime.fromISO(telemetryRecord._time).toMillis();

    if (telemetryRecord.callForCool) {
      coolingCall.data?.push([time, 0, 25]);
    } else {
      coolingCall.data?.push([time, null, null]);
    }

    if (telemetryRecord.callForHeat) {
      heatingCall.data?.push([time, 0, 25]);
    } else {
      heatingCall.data?.push([time, null, null]);
    }

    // @ts-expect-error noCall is a calculated value coming from the flux query
    if (telemetryRecord.noCall) {
      noneCall.data?.push([time, 0, 25]);
    } else {
      noneCall.data?.push([time, null, null]);
    }

    if (isChiller) {
      if (telemetryRecord.pc) {
        pumpCommand.data?.push([time, 0, 25]);
      } else {
        pumpCommand.data?.push([time, null, null]);
      }
    }
  });

  if (isChiller) {
    return [coolingCall, noneCall, pumpCommand];
  }

  return [heatingCall, coolingCall, noneCall];
}

export function getVisibilityStateForElectricChartLabel(label: string) {
  const VISIBLE_VALUES = ["kwatts"];
  const [labelKey] = label.split("-");

  const isLabelAVisibleValue =
    VISIBLE_VALUES.findIndex((visibleValue) => labelKey === visibleValue) >= 0;

  return isLabelAVisibleValue;
}

export function determineBucket(diff: { hours: number; days: number }) {
  if (diff.days === 0 && diff.hours < 12) {
    return { bucket: "devices_telemetry", granularity: "1m" };
  }
  if (
    (diff.days === 0 && diff.hours >= 12) ||
    (diff.days === 1 && diff.hours === 0)
  ) {
    return { bucket: "devices_telemetry_5m", granularity: "5m" };
  }
  if (diff.days >= 1 && diff.days < 4) {
    return { bucket: "devices_telemetry_10m", granularity: "10m" };
  }
  if (diff.days >= 4 && diff.days <= 8) {
    return { bucket: "devices_telemetry_15m", granularity: "15m" };
  }

  return { bucket: "devices_telemetry_1h", granularity: "1h" };
}

export function shiftTimeRange(
  startDate: DateTime,
  endDate: DateTime,
  direction: "backward" | "forward",
  setDatesAndBucket: (
    start: DateTime,
    end: DateTime,
    bucket: string,
    granularity: string,
  ) => void,
) {
  const elapsedTime = endDate.diff(startDate, ["days", "hours"]);

  const newStartDate =
    direction === "backward"
      ? DateTime.fromISO(startDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(startDate.plus(elapsedTime).toISO());

  const newEndDate =
    direction === "backward"
      ? DateTime.fromISO(endDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(endDate.plus(elapsedTime).toISO());

  const diff = newEndDate.diff(newStartDate, ["days", "hours"]);

  const bucket = determineBucket(diff);

  setDatesAndBucket(
    newStartDate,
    newEndDate,
    bucket.bucket,
    bucket.granularity,
  );
}

export const handleAfterSetExtremes = (
  min: number,
  max: number,
  setDatesAndBucket: (
    start: DateTime,
    end: DateTime,
    bucket: string,
    granularity: string,
  ) => void,
) => {
  const minDate = DateTime.fromMillis(min);
  const maxDate = DateTime.fromMillis(max);

  const startDateTime = DateTime.fromISO(minDate.toISO());
  const endDateTime = DateTime.fromISO(maxDate.toISO());

  const diff = endDateTime.diff(startDateTime, ["days", "hours"]);

  const bucket = determineBucket(diff);

  setDatesAndBucket(
    startDateTime,
    endDateTime,
    bucket.bucket,
    bucket.granularity,
  );
};
