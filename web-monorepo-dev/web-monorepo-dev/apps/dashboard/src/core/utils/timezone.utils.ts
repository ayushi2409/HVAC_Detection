import { DateTime } from "luxon";
import tz_lookup from "tz-lookup";

export function getBuildingTimezone(lat: number, lng: number) {
  return tz_lookup(lat, lng);
}

export const convertUtcToTimezone = (utcIso: string, timezone: string) => {
  return DateTime.fromISO(utcIso, { zone: "utc" }).setZone(timezone);
};
