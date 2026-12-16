"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ICellRendererParams } from "ag-grid-community";

import { useJobsForEquipment } from "../hooks/use-jobs-for-equipment";
import { useUpdateTaskJob } from "../hooks/use-update-task-job";
import type { TaskListItem } from "../types/task-list";

export function SelectJobCell({
  data,
  value,
}: ICellRendererParams<TaskListItem, string | null>) {
  const { data: jobs } = useJobsForEquipment(data?.equipment.id);
  const { mutate: updateTaskJob } = useUpdateTaskJob();

  if (value) {
    return value;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <span className="text-brand cursor-pointer font-medium">
          Select Job
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {jobs.length === 0 ? (
          <DropdownMenuItem disabled>
            No draft jobs for this equipment
          </DropdownMenuItem>
        ) : (
          jobs.map((job) => (
            <DropdownMenuItem
              key={job.id}
              onClick={() => {
                if (!data) return;

                updateTaskJob({
                  taskId: data.id,
                  jobId: job.id,
                  taskTitle: data.title,
                  jobTitle: job.title,
                });
              }}
            >
              {job.title}
              {job.jobType ? ` (${job.jobType})` : ""}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
