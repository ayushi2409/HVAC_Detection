import { TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import type { AlertHistoryByAlertId } from "@/core/services/alerts.service";

/**
 * Alert points are stamped with the rule engine's processing time
 * (`_time`/`time`), which can lag the evaluated telemetry by several
 * minutes. The telemetry's own timestamp is stored on the alert as
 * `telemetryTimestamp`; some older alerts lack it, so fall back to the
 * alert point time.
 */
export function getTripInstant(
  source: TSDB.Alert | AlertHistoryByAlertId,
): DateTime {
  if (source.telemetryTimestamp) {
    return DateTime.fromMillis(source.telemetryTimestamp, { zone: "utc" });
  }

  const pointTime = "_time" in source ? source._time : source.time;

  return DateTime.fromISO(pointTime, { zone: "utc" });
}
