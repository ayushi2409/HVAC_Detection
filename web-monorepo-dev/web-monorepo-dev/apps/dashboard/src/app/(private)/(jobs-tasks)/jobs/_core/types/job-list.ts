import type { CSSProperties } from "react";

export type JobStatus =
  | "IN_DRAFT"
  | "PUBLISHING"
  | "OPEN"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "CANCELED"
  | "COMPLETE";

export type JobListItem = {
  id: string;
  title: string;
  status: JobStatus;
  buildOpsJobId: string | null;
  jobDetails: {
    departmentId: string;
    departmentName: string;
    buildOpsJobTypeId: string;
    jobTagType: string;
    jobTagName: string;
  } | null;
  building: { id: string; name: string };
  equipment: {
    id: string;
    profile: { data: unknown } | null;
    device: { deviceId: string } | null;
  };
  createdBy: { id: number; displayName: string };
  _count: { tasks: number };
  createdAt: string;
};

export type JobsListResponse = {
  status: string;
  data: JobListItem[];
  totalCount: number;
  pagination?: {
    nextCursor: string | null;
    hasMore: boolean;
    take: number;
    limit: number;
  };
};

export type JobListBaseItem = {
  id: string;
  title: string;
  status: JobStatus;
  buildOpsJobId: string | null;
  createdAt: string;
};

export type JobsListBaseResponse = {
  status: string;
  data: JobListBaseItem[];
  pagination?: {
    nextCursor: string | null;
    hasMore: boolean;
    take: number;
    limit: number;
  };
};

export const ACTIVE_JOB_STATUSES: JobStatus[] = [
  "IN_DRAFT",
  "OPEN",
  "IN_PROGRESS",
  "ON_HOLD",
];

export const HISTORY_JOB_STATUSES: JobStatus[] = ["COMPLETE", "CANCELED"];

export const JOB_STATUS_BADGE: Record<
  JobStatus,
  {
    label: string;
    color?: "orange" | "blue" | "sky" | "amber" | "red" | "green";
    style?: CSSProperties;
  }
> = {
  IN_DRAFT: {
    label: "In-Draft",
    style: { backgroundColor: "darkorange", color: "white" },
  },
  PUBLISHING: { label: "Publishing" },
  OPEN: {
    label: "Open",
    style: { backgroundColor: "cornflowerblue", color: "white" },
  },
  IN_PROGRESS: { label: "In Progress", color: "sky" },
  ON_HOLD: { label: "On Hold", color: "amber" },
  CANCELED: { label: "Canceled", color: "red" },
  COMPLETE: { label: "Complete", color: "green" },
};

export type PublishTaskResult = {
  id: string;
  title: string;
  status: "PUBLISHED" | "FAILED";
  buildOpsTaskId?: string;
  buildOpsTaskNumber?: number;
  error?: string;
};

export type PublishJobResult = {
  job: JobListItem;
  buildOpsJobId: string | null;
  buildOpsJobNumber: string | null;
  tasks: PublishTaskResult[];
};

export type PublishJobResponse = {
  status: string;
  data: PublishJobResult;
};

export type DeleteJobResult = {
  message: string;
  tasksAction: "deleted" | "removedFromJob";
  deletedTaskIds?: string[];
  removedTaskIds?: string[];
  skippedTaskIds?: string[];
};
