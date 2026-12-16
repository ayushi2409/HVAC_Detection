import { Badge } from "@nclarity/ui";

import type { TelemetryExportResponseItem } from "@/app/(authorized)/telemetry-history/_core/service.ssr";

export function ExportRequestItem(props: {
  item: TelemetryExportResponseItem;
}) {
  const { item } = props;

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  let chipColor = item.status === "Completed" ? "brand" : "yellow";

  chipColor = item.status === "Failed" ? "red" : chipColor;
  const equipment = item.equipmentIds.filter((eq) => !!eq.equipment);

  return (
    <li className="flex items-center justify-between gap-x-6 rounded-md px-6 py-2">
      <div className="min-w-0">
        <div>
          <div className="flex items-center">
            <p className="my-0 font-semibold leading-10">
              {dateFormatter.format(new Date(item.createdAt))}
            </p>
            <Badge color={chipColor as "brand"} className="ml-4">
              {item.status}
            </Badge>
          </div>
        </div>
        <p className="my-0 text-sm">Export type: {item.type}</p>
      </div>
      <div>
        <p className="my-2">
          {dateFormatter.format(new Date(item.startDate))} -{" "}
          {dateFormatter.format(new Date(item.endDate))}
        </p>
        <p className="my-2 text-right text-sm font-semibold text-gray-700">
          {equipment
            .map((equipmentId) => equipmentId.equipment.pulseId)
            .join(", ")}
        </p>
      </div>
    </li>
  );
}
