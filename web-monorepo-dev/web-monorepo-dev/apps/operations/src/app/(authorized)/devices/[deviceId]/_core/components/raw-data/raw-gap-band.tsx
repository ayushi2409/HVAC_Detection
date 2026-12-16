import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { DateTime } from "luxon";

import type { RawTelemetryGap } from "../../../../_core/services/client";

export type RawGapBandProps = {
  gap: RawTelemetryGap;
};

function formatRange(start: string, end: string): string {
  const startDt = DateTime.fromISO(start, { zone: "utc" });
  const endDt = DateTime.fromISO(end, { zone: "utc" });

  if (!startDt.isValid || !endDt.isValid) return `${start} – ${end}`;

  return `${startDt.toFormat("MMM d, HH:mm")} – ${endDt.toFormat(
    "HH:mm 'UTC'",
  )}`;
}

/** FR-018: a capture gap reads as "we did not keep it", never as device silence. */
export function RawGapBand({ gap }: RawGapBandProps) {
  return (
    <div className="flex h-full items-center px-3">
      <div
        role="status"
        className="flex w-full items-center gap-2 rounded-md border border-dashed border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-800"
      >
        <ExclamationTriangleIcon className="h-4 w-4 shrink-0" />
        <span>
          Raw history is missing for {formatRange(gap.start, gap.end)} (
          {gap.reason}).
        </span>
      </div>
    </div>
  );
}
