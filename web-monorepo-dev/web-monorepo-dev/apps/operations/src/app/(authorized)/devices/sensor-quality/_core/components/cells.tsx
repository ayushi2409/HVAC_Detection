import { Badge, Tooltip } from "@nclarity/ui";
import { ICellRendererParams } from "ag-grid-community";

import { SensorQualityRecord } from "./columns";

function formatPercentage(count: number, total: number): string {
  if (total <= 0) {
    return "0%";
  }

  const percentage = (count / total) * 100;

  // Avoid showing "0%" for small-but-non-zero values.
  if (percentage > 0 && percentage < 1) {
    const oneDecimal = Math.round(percentage * 10) / 10;

    return oneDecimal === 0 ? "<0.1%" : `${oneDecimal}%`;
  }

  return `${Math.round(percentage)}%`;
}

export function NullFieldsCell({
  data,
}: ICellRendererParams<SensorQualityRecord>) {
  const fields = data?.nullFields ?? [];
  const totalRecords = data?.totalRecords ?? 0;

  if (fields.length === 0) {
    return <span className="text-gray-400">—</span>;
  }

  return (
    <div className="flex flex-wrap gap-1 py-1">
      {fields.map((item) => {
        const percentage = formatPercentage(item.count, totalRecords);

        return (
          <Tooltip
            key={item.field}
            className="!overflow-visible"
            fixedHeight={false}
            title={`Sensor reported data, but has missing timestamps (${percentage} missing records).`}
          >
            <div>
              <Badge color="zinc">
                {item.field} ({percentage})
              </Badge>
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
}

export function SensorAbsentFieldsCell({
  data,
}: ICellRendererParams<SensorQualityRecord>) {
  const fields = data?.sensorAbsentFields ?? [];

  if (fields.length === 0) {
    return <span className="text-gray-400">—</span>;
  }

  return (
    <div className="flex flex-wrap gap-1 py-1">
      {fields.map((field) => (
        <Tooltip
          key={field}
          className="!overflow-visible"
          fixedHeight={false}
          title="Sensor sent zero data points during the entire selected time range."
        >
          <div>
            <Badge color="red">{field}</Badge>
          </div>
        </Tooltip>
      ))}
    </div>
  );
}
