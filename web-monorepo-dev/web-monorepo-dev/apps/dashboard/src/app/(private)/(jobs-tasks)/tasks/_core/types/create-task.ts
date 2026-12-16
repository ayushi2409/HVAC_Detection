export type {
  EntityBuilding,
  EntityEquipment,
} from "../../../_core/types/entities";

export type LockedTaskEquipment = {
  buildingId: string;
  buildingName: string;
  equipmentId: string;
  equipmentName: string;
};

export type SavedTaskInfo = {
  id: string;
  title: string;
  description?: string;
  buildingId: string;
  buildingName?: string;
  equipmentId: string;
  equipmentName?: string;
  jobId?: string;
  jobTitle?: string;
};

export type TaskOrigin = "MANUAL" | "FROM_INSIGHT" | "FROM_CHART";

export const TaskOrigin = {
  MANUAL: "MANUAL",
  FROM_INSIGHT: "FROM_INSIGHT",
  FROM_CHART: "FROM_CHART",
} as const;

// jobId's presence, not origin's value, signals a job-attached task —
// origin is legitimately "MANUAL" here too.
export type CreateTaskFormMode =
  | {
      mode: "open";
      onClose: () => void;
      onJobReady?: (jobId: string, equipmentId: string) => void | Promise<void>;
      onDraftSaved?: (task: SavedTaskInfo) => void;
    }
  | {
      mode: "locked";
      origin: "FROM_INSIGHT" | "FROM_CHART" | "MANUAL";
      originId?: string;
      // ISO timestamp of the chart point `originId` was taken from — needed
      // alongside originId to look the telemetry point back up for "Write
      // with AI". Only ever set when origin is "FROM_CHART".
      originTimestamp?: string;
      equipment: LockedTaskEquipment;
      description?: string;
      jobId?: string;
      jobTitle?: string;
      taskId?: string;
      title?: string;
      onClose: () => void;
      onJobReady?: (jobId: string, equipmentId: string) => void | Promise<void>;
    };

export type CreateTaskPayload = {
  title: string;
  description?: string;
  buildingId: string;
  equipmentId: string;
  origin: TaskOrigin;
  originId?: string;
  jobId?: string;
};

// Mirrors the backend's JSON diagnosis contract (POST /v3/tasks/description).
export type TaskDescriptionResult = {
  possible_cause: string[];
  note: string;
  recommendation_checks: string[];
};

export type CreatedTask = {
  id: string;
  title: string;
  description: string | null;
  buildingId: string;
  equipmentId: string;
  origin: TaskOrigin;
  status: string;
  buildOpsTaskId: string | null;
  createdById: number;
  createdAt: string;
  updatedAt: string;
};
