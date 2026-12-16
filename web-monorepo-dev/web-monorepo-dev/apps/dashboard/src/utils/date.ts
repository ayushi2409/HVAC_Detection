import { DateTime } from "luxon";

export function subtractDays(date: Date | DateTime, days: number): Date {
  const dt = date instanceof DateTime ? date : DateTime.fromJSDate(date);

  return dt.minus({ days }).toJSDate();
}
