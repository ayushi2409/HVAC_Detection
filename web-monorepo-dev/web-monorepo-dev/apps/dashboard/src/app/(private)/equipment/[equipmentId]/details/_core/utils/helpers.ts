import { DateTime } from "luxon";

export const extractTime = (values: unknown, timezone: string) => {
  const ctx = values as {
    x: number;
    y: number;
    series?: { name?: string };
  };
  const x = ctx.x ?? 0;
  const y = ctx.y;
  const name = ctx.series?.name ?? "";

  const time = DateTime.fromMillis(x, {
    zone: "utc",
  }).toBuildingTime(timezone);

  const reading = typeof y === "number" ? y.toFixed(2) : y;

  return { time, name, reading };
};

export function formatReading(params: { value: number | string }): string {
  const value = Number(params.value);

  return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}
