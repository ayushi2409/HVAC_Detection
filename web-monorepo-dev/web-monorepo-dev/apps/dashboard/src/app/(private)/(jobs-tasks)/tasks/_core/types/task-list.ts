export type TaskOrigin =
  | "MANUAL"
  | "FROM_INSIGHT"
  | "FROM_CHART"
  | "CREATED_ON_JOB";

export type TaskListItem = {
  id: string;
  title: string;
  description: string | null;
  origin: TaskOrigin;
  status: "IN_DRAFT" | "PUBLISHED" | "FAILED";
  buildOpsTaskId: string | null;
  buildOpsTaskNumber: number | null;
  createdAt: string;
  building: { id: string; name: string };
  equipment: {
    id: string;
    profile: { data: unknown } | null;
    device: { deviceId: string } | null;
  };
  job: { id: string; title: string; status: string } | null;
  createdBy: { id: number; displayName: string };
};

export type TasksListResponse = {
  status: string;
  data: TaskListItem[];
  totalCount: number;
  pagination?: {
    nextCursor: string | null;
    hasMore: boolean;
    take: number;
    limit: number;
  };
};
