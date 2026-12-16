import clsx from "clsx";
import { DateTime } from "luxon";
import { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

type ChartTableProps = HTMLAttributes<HTMLTableElement> & {
  data: Record<string, unknown>[];
};

const TO_REMOVE = [
  "_start",
  "_stop",
  "_field",
  "_measurement",
  "table",
  "result",
  "_time",
];

function cleanupData(data: Record<string, unknown>[]) {
  return data.map((row) => {
    const cleanedRow: Record<string, unknown> = {};

    Object.entries(row).forEach(([key, value]) => {
      if ("_time" in row) {
        cleanedRow["Time"] = row._time;
      }
      if (!TO_REMOVE.includes(key)) {
        cleanedRow[key] = value;
      }
    });

    return cleanedRow;
  });
}

export function ChartTable(props: ChartTableProps) {
  const { data, className, ...otherProps } = props;

  const cleanedData = cleanupData(data);
  const columns =
    cleanedData?.length > 0
      ? Object.keys(cleanedData[0]).filter((col) => col !== "__tz")
      : [];

  const getCellValue = (col: string, row: Record<string, unknown>) => {
    const value = row[col];

    if (typeof value === "string") {
      return value;
    }

    if (typeof value === "number") {
      return value.toFixed(2);
    }

    if (typeof value === "boolean") {
      return value ? "True" : "False";
    }

    if (value instanceof Date) {
      return DateTime.fromJSDate(value)
        .setZone(typeof row.__tz === "string" ? row.__tz : "UTC")
        .toFormat("LLL dd, yyyy 'at' h:mm a");
    }

    return "-";
  };

  if (!cleanedData.length) return null;

  return (
    <div className="mb-4 max-h-80 w-full overflow-auto rounded-md border">
      <table
        {...otherProps}
        className={clsx(twMerge("w-max text-left text-sm", className))}
      >
        <thead className="sticky top-0 z-10 bg-gray-100">
          <tr>
            {columns.map((col: string) => {
              return (
                <th key={col} className="whitespace-nowrap border-b px-2 py-2">
                  {col}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {cleanedData.map((row) => (
            <tr key={row._time as string} className="border-b">
              {columns.map((col: string) => (
                <td key={col} className="whitespace-nowrap px-4 py-1">
                  {getCellValue(col, row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
