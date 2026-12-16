import { Badge } from "@nclarity/ui";

import { JOB_STATUS_BADGE, type JobListItem } from "../types/job-list";
import { getEquipmentName } from "../utils/equipment";

export function JobDetailsHeader({ job }: { job: JobListItem }) {
  const { label, color, style } = JOB_STATUS_BADGE[job.status];

  return (
    <div className="flex flex-col gap-2 border-0 border-b border-solid border-gray-200 bg-white px-4 pb-3 ">
      <div className="flex items-center gap-2">
        <Badge color={color} style={style}>
          {label}
        </Badge>
        <span className="text-xs text-gray-500">
          {job.building.name} | {getEquipmentName(job.equipment)} |{" "}
          {job._count.tasks} {job._count.tasks > 1 ? "Tasks" : "Task"}
        </span>
      </div>
    </div>
  );
}
