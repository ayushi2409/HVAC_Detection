import { Badge } from "@nclarity/ui";
import type { ReactNode } from "react";

import type { TaskListItem } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { useGetJobDetailQuery } from "@/core/queries/jobs.queries";
import { JOB_STATUS_BADGE, type JobListItem } from "../types/job-list";
import { getEquipmentName } from "../utils/equipment";
import { JobTasksList } from "./job-tasks-list";
import { TaskDetailsView } from "./task-details-view";

type JobPublishedDetailsProps = {
  job: JobListItem;
  tasks: TaskListItem[];
  isLoadingTasks: boolean;
  menuContainer?: HTMLElement | null;
  viewingTask: TaskListItem | null;
  onViewTask: (task: TaskListItem | null) => void;
};

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-0 border-b border-solid border-gray-100 py-2.5 pr-3 last:border-b-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-right text-xs font-medium text-gray-700">
        {value}
      </span>
    </div>
  );
}

export function JobPublishedDetails({
  job,
  tasks,
  isLoadingTasks,
  menuContainer,
  viewingTask,
  onViewTask,
}: JobPublishedDetailsProps) {
  const jobDetailQuery = useGetJobDetailQuery(job.id);
  const { label, color, style } = JOB_STATUS_BADGE[job.status];

  if (viewingTask) {
    return (
      <TaskDetailsView
        task={viewingTask}
        jobNumber={jobDetailQuery.data?.buildOpsJobNumber ?? null}
        departmentName={job.jobDetails?.departmentName ?? null}
      />
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <h3 className="!mb-0 mt-4 px-4 text-sm font-semibold text-gray-700">
        Job Details
      </h3>
      <div className="flex flex-col px-4 py-1">
        <DetailRow
          label="Job ID"
          value={
            jobDetailQuery.isLoading
              ? "Loading…"
              : jobDetailQuery.data?.buildOpsJobNumber ?? "—"
          }
        />
        <DetailRow label="Building" value={job.building.name} />
        <DetailRow label="Equipment" value={getEquipmentName(job.equipment)} />
        <DetailRow
          label="Status"
          value={
            <Badge color={color} style={style}>
              {label}
            </Badge>
          }
        />
        <DetailRow label="Job Type" value={job.jobDetails?.jobTagName ?? "—"} />
        <DetailRow
          label="Service Agreement"
          value={
            jobDetailQuery.isLoading
              ? "Loading…"
              : jobDetailQuery.data?.serviceAgreement?.name ?? "—"
          }
        />
        <DetailRow
          label="Department"
          value={job.jobDetails?.departmentName ?? "—"}
        />
      </div>
      <div className="border-0 border-t border-solid border-gray-200 px-4 py-3">
        <h3 className="!mb-0 text-sm font-semibold text-gray-900">
          Job Description
        </h3>
        <p className="mt-2 text-sm text-gray-700">
          {jobDetailQuery.isLoading
            ? "Loading description…"
            : jobDetailQuery.data?.description || "No description provided."}
        </p>
      </div>
      <div className="flex flex-1 flex-col overflow-hidden">
        <h4 className="!m-0 px-4 text-xs font-semibold uppercase text-gray-900">
          Tasks {isLoadingTasks ? null : `(${tasks.length})`}
        </h4>
        <div className="flex-1 overflow-y-auto">
          <JobTasksList
            readOnly
            tasks={tasks}
            isLoading={isLoadingTasks}
            menuContainer={menuContainer}
            onTaskClick={onViewTask}
          />
        </div>
      </div>
    </div>
  );
}
