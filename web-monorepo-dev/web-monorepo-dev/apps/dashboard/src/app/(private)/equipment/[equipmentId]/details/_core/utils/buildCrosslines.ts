import { CrossLineOptions } from "@nclarity/ui";

import EQUIPMENT from "@/constants/equipment";
import { AgChartData } from "./buildAgSeries";

type BooleanSeriesKey = "callForCool" | "callForHeat" | "noCall" | "pc";

function computeRangesFromBooleanSeries(
  data: AgChartData[],
  key: BooleanSeriesKey,
) {
  const ranges: { start: Date; end: Date }[] = [];
  let start: Date | null = null;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const isTrue = !!row[key];
    const time = row._time;

    if (isTrue && !start) {
      start = new Date(time);
    } else if (!isTrue && start) {
      const prev = data[i - 1];

      ranges.push({ start, end: new Date(prev._time) });
      start = null;
    }
  }

  if (start) {
    ranges.push({ start, end: new Date(data[data.length - 1]._time) });
  }

  return ranges;
}

export function buildCrossLinesFromData(data: AgChartData[]) {
  const crossLinesForTime = [];
  const CALL_KEYS: BooleanSeriesKey[] = [
    "callForCool",
    "noCall",
    "callForHeat",
    "pc",
  ];

  for (const key of CALL_KEYS) {
    const ranges = computeRangesFromBooleanSeries(data, key);
    const color =
      EQUIPMENT.callCycleColor[key as keyof typeof EQUIPMENT.callCycleColor];

    const fillOpacity = key === "pc" ? 0.3 : 0.3;

    for (const r of ranges) {
      crossLinesForTime.push({
        type: "range",
        range: [r.start, r.end],
        fill: color,
        fillOpacity,
        stroke: color,
        strokeWidth: 0.5,
        label: {
          enabled: false,
        },
      } as CrossLineOptions);
    }
  }

  return crossLinesForTime;
}
