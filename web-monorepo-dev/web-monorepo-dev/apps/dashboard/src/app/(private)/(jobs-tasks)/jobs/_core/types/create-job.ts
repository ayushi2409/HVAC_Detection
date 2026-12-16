export type JobInitialStatus = "OPEN" | "ON_HOLD";

export const JobInitialStatus = {
  OPEN: "OPEN",
  ON_HOLD: "ON_HOLD",
} as const;

export type JobTypeCategory = "MaintenanceType" | "JobType";

export const JobTypeCategory = {
  MAINTENANCE: "MaintenanceType",
  JOB: "JobType",
} as const;

export type BuildOpsJobType = {
  id: string;
  tagType: JobTypeCategory;
  tagName: string;
  note: string | null;
  color: string | null;
  companyId: string;
  version: number;
};

export type BuildOpsServiceAgreement = {
  id: string;
  agreementNumber: string;
  agreementName: string;
};

export type BuildOpsDepartment = {
  id: string;
  tagName: string;
  isActive: boolean;
};

export type {
  EntityBuilding as JobBuilding,
  EntityEquipment as JobEquipment,
} from "../../../_core/types/entities";

export type CreateJobPayload = {
  title: string;
  description?: string;
  buildingId: string;
  equipmentId: string;
  department: { id: string; name: string };
  jobType: { id: string; tagType: string; tagName: string };
  serviceAgreement: { id: string; name: string };
  requestedInitialStatus: JobInitialStatus;
  taskIds?: string[];
};

export type CreatedJob = {
  id: string;
  title: string;
  description: string | null;
  buildingId: string;
  equipmentId: string;
  status: string;
  requestedInitialStatus: JobInitialStatus;
  buildOpsJobId: string | null;
  buildOpsJobNumber: string | null;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  department: { id: string; name: string } | null;
  jobType: { id: string; tagType: string; tagName: string } | null;
  serviceAgreement: { id: string; name: string } | null;
  tasks: { id: string; title: string; origin: string }[];
  importedTasks?: string[];
};

export type JobFormMode =
  | {
      mode: "create";
      onClose: () => void;
      onCreated?: (job: CreatedJob) => void | Promise<void>;
    }
  | { mode: "edit"; job: CreatedJob; onClose: () => void };

export type EmbeddedJobPayload = Omit<
  CreateJobPayload,
  "buildingId" | "equipmentId"
>;

// POST /v3/jobs/create-job-with-task expects the task's origin as one of
// "MANUAL" | "FROM_INSIGHT" | "FROM_CHART" — singular, unlike the plural
// TaskOrigin ("FROM_INSIGHTS" | "FROM_CHARTS") used by POST /v3/tasks. This
// flow only ever creates tasks from the open Create Task form, so origin is
// always the literal "MANUAL" at the one call site that uses this type — no
// mapping to/from TaskOrigin needed for the other two values yet.
export type CreateJobWithTaskPayload = {
  job: CreateJobPayload;
  task: {
    title: string;
    buildingId: string;
    equipmentId: string;
    description?: string;
    origin: "MANUAL" | "FROM_INSIGHT" | "FROM_CHART";
    originId?: string;
  };
};

export type CreatedJobWithTask = {
  job: CreatedJob;
  task: {
    id: string;
    title: string;
    description: string | null;
    buildingId: string;
    equipmentId: string;
    origin: "MANUAL" | "FROM_INSIGHT" | "FROM_CHART";
    status: string;
    buildOpsTaskId: string | null;
    createdById: number;
    createdAt: string;
    updatedAt: string;
  };
};
