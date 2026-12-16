import { DateTime } from "luxon";

export * from "./alerts";
export { TimeSelector } from "./charts/components/time-selector";
export * from "./charts/core/store";
export * from "./charts/integrated";
export * from "./core/types";
export * from "./devices";
export * from "./equipment";
export * from "./grid";
export * from "./helpers";
export * from "./hooks";
export * from "./posthog/provider";
export * from "./posthog/server";
export * from "./telemetry-converter";

declare module "luxon/src/datetime" {
  export interface DateTime {
    toInputDateTimeLocal: () => string;
    toBuildingTime: (timezone?: string | null, format?: string) => string;
  }
}

DateTime.prototype.toInputDateTimeLocal = function (): string {
  const _self = this as DateTime;

  return _self.toFormat("yyyy-MM-dd'T'HH:mm");
};

DateTime.prototype.toBuildingTime = function (
  timezone?: string | null,
  format?: string,
): string {
  const _self = this as DateTime;
  const dt = timezone
    ? convertUtcToTimezone(_self.toUTC().toISO() as string, timezone)
    : _self;

  if (format) {
    return dt.toFormat(format);
  }

  return dt.toFormat("MM/dd hh:mm a");
};

export const convertUtcToTimezone = (utcIso: string, timezone: string) => {
  return DateTime.fromISO(utcIso).setZone(timezone);
};
