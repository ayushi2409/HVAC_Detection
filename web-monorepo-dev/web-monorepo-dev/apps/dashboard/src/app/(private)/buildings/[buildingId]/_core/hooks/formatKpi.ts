import { format } from "mathjs";

export function formatKpi(value: unknown | null) {
  if (!value) {
    return "-";
  }

  return format(value, {
    precision: 1,
    notation: "fixed",
  });
}
