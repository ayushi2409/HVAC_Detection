export type BuildOpsServiceAgreement = {
  id: string;
  agreementNumber: string;
  agreementName: string;
};

// Possible lifecycle states of a vPM session
export type VpmSessionStatus = "IN_PROGRESS" | "REVIEW" | "PUBLISHED";

// The type of vPM inspection — determines which set of variables are captured
export type VpmType = "COOLING" | "HEATING";

// A vPM session ties one BuildOps job to one building for the duration of the inspection
export type VpmSession = {
  id: string;
  buildingId: string;
  buildOpsJobId: string;
  integrationId: string;
  createdById: number;
  status: VpmSessionStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type BuildOpsDepartmentAudit = {
  createdBy: string | null;
  deletedBy: string | null;
  lastUpdatedBy: string | null;
  createdDate: string;
  deletedDate: string | null;
  lastUpdatedDate: string;
};

// A BuildOps department — used to assign a repair to a department when creating/updating a repair
export type BuildOpsDepartment = {
  id: string;
  tagType: string;
  tagName: string;
  note: string | null;
  color: string | null;
  syncLog: string | null;
  parentId: string | null;
  hierarchy: string | null;
  entityType: string;
  tenantId: string;
  tenantCompanyId: string;
  phonePrimary: string | null;
  email: string | null;
  logoUrl: string | null;
  intacctEntityId: string | null;
  intacctDepartmentId: string | null;
  intacctClassId: string | null;
  intacctLocationId: string | null;
  adpExportDepartmentId: string | null;
  adpExportClassId: string | null;
  adpExportLocationCode: string | null;
  offlineUpdatedDateTime: string | null;
  isActive: boolean;
  quoteTemplateId: string | null;
  audit: BuildOpsDepartmentAudit;
};

// A BuildOps job type category — "MaintenanceType" for scheduled maintenance
// work, "JobType" for everything else (repairs, one-off work)
export type JobTypeCategory = "MaintenanceType" | "JobType";

export const JobTypeCategory = {
  MAINTENANCE: "MaintenanceType",
  JOB: "JobType",
} as const;

// A BuildOps job type — used to classify a job/repair when creating it (e.g. "AC Repair", "Quarterly PM")
export type BuildOpsJobType = {
  id: string;
  tagType: JobTypeCategory;
  tagName: string;
  note: string | null;
  color: string | null;
  companyId: string;
  version: number;
};

type BuildOpsJobAudit = {
  createdBy: string | null;
  createdDate: string;
  createdDateTime: number;
  deletedBy: string | null;
  deletedDate: string | null;
  deletedDateTime: number;
  lastUpdatedBy: string | null;
  lastUpdatedDate: string;
  lastUpdatedDateTime: number;
};

type BuildOpsJobDepartment = {
  id: string;
  name: string;
};

type BuildOpsJobAttribute = {
  attributeDisplayName: string;
  attributeName: string;
  attributeDataType: string;
  value: string;
};

// A BuildOps job — used to start a vPM session against a specific work order
export type BuildOpsJob = {
  id: string;
  jobNumber: string;
  issueDescription: string | null;
  status: string;
  customIdentifier: string | null;
  customerProvidedJobNumber: string | null;
  customerProvidedPONumber: string | null;
  customerName: string | null;
  customerSortKey: string | null;
  customerId: string;
  customerPropertyName: string | null;
  customerPropertySortKey: string | null;
  customerPropertyId: string;
  customerRepSortKey: string | null;
  customerRepName: string | null;
  customerPropertyTypeName: string | null;
  bestContact: string | null;
  preferredTechnicianId: string | null;
  amountNotToExceed: number;
  accountingRefId: string | null;
  syncLog: string | null;
  jobTypeId: string | null;
  jobTypeSortKey: string | null;
  jobTypeName: string | null;
  priority: string | null;
  parentId: string | null;
  parentSortKey: string | null;
  hierarchy: string | null;
  entityType: string;
  version: number;
  tenantId: string;
  tenantCompanyId: string;
  syncStatus: string | null;
  ownerSortKey: string | null;
  quoteId: string | null;
  ownerId: string | null;
  costAmount: number;
  authorizedById: string | null;
  customerProvidedWONumber: string | null;
  billingCustomerId: string | null;
  billingCustomerName: string | null;
  accountingVersion: string | null;
  detailedJobCostingEnabled: boolean;
  priceBookId: string | null;
  jobTypeInternal: string | null;
  dueDate: string | null;
  serviceAgreementId: string | null;
  completedDate: number | null;
  maintenanceTemplateId: string | null;
  sageJobId: string | null;
  previousStatus: string | null;
  totalBudgetedHours: number;
  soldById: string | null;
  accountingJobNumber: string | null;
  certifiedPayroll: boolean;
  serviceChannelRequestId: number | null;
  serviceChannelWorkOrderId: string | null;
  serviceChannelDescription: string | null;
  jcContractId: string | null;
  procurementStatus: string | null;
  accountManagerId: string | null;
  invoiceStatus: string | null;
  closeoutReport: boolean;
  billingStatus: string | null;
  reviewStatus: string | null;
  manualQuoteStatus: string | null;
  automatedProcurementStatus: string | null;
  billingType: string | null;
  automatedQuoteStatus: string | null;
  isFlagged: boolean;
  labourRateGroupId: string | null;
  serviceAgreementGenerationId: string | null;
  taxAmountQuoted: number;
  amountPreTaxQuoted: number;
  amountQuoted: number;
  workTypeId: string | null;
  automatedReceiptStatus: string | null;
  accountingJobStatus: string | null;
  blanketPOId: string | null;
  isUseTaxable: boolean;
  departments: BuildOpsJobDepartment[];
  attributes: Record<string, BuildOpsJobAttribute>;
  audit: BuildOpsJobAudit;
};

export type BuildOpsJobsResult =
  | { status: "WARMING" }
  | { status: "OK"; data: BuildOpsJob[] };

// A vPM snapshot — the equipment readings captured at a point in time
type VpmSnapshot = {
  id: string;
  equipmentId: string;
  snapshotDate: string;
  intervalType: string;
  timestamp: string;
  timeInCooling: number;
  totalAmps: number;
  outdoorAirTemp: number;
  telemetryData: Record<string, unknown>;
  telemetryId: string;
  telemetryTs: string;
  vpmType: VpmType;
  createdAt: string;
  updatedAt: string;
};

// Join record between a session and a selected equipment snapshot — one per piece of equipment added to the session
export type VpmSessionSnapshot = {
  id: string;
  sessionId: string;
  vpmSnapshotId: string;
  equipmentId: string;
  snapshot: VpmSnapshot;
  equipment: {
    id: string;
    type: string;
    pulseId: string;
  };
  createdAt: string;
  updatedAt: string;
};

// Records a single BuildOps task that was marked complete within a session
export type VpmTaskCompletion = {
  id: string;
  sessionId: string;
  buildOpsTaskId: string;
  completedAt: string;
  completedById: number;
};

// Join between a repair task and a flagged variable — links a specific flag to a repair task
export type VpmRepairFlag = {
  id: string;
  repairTaskId: string;
  vpmFlagId: string;
  createdAt: string;
  flag: VpmVariableFlag;
};

// An individual line-item task inside a repair (maps to a BuildOps work order line)
export type VpmRepairTask = {
  id: string;
  repairId: string;
  sessionId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  flaggedValues: VpmRepairFlag[];
  createdAt: string;
  updatedAt: string;
};

// A repair recommendation created during a session for a specific piece of equipment
export type VpmRepair = {
  id: string;
  sessionId: string;
  equipmentId: string;
  title: string;
  description: string;
  //job description with all tasks
  compiledDescription: string;
  buildOpsDepartmentId: string;
  serviceAgreementId: string;
  jobTypeId: string | null;
  buildOpsJobId: string | null; // populated after the repair is published to BuildOps
  publishedAt: string | null;
  repairTasks: VpmRepairTask[];
  createdAt: string;
  updatedAt: string;
};

// Full session detail returned by GET /vpm-sessions/:sessionId — includes all related records and a computed summary
export type VpmSessionDetail = VpmSession & {
  snapshots: VpmSessionSnapshot[];
  taskCompletions: VpmTaskCompletion[];
  repairs: VpmRepair[];
  summary: {
    equipmentCount: number;
    tasksCompleted: number;
    repairsCreated: number;
    flaggedIssuesCount: number;
  };
};

// A flagged variable on a snapshot — marks a reading that needs attention or follow-up
export type VpmVariableFlag = {
  id: string;
  vpmSnapshotId: string;
  variableName: string;
  userId: number | null; // null if the flagging user was deleted
  flaggedAt: string;
  createdAt: string;
  updatedAt: string;
};

// A raw BuildOps task as returned by the BuildOps API
export type BuildOpsTask = {
  id: string;
  isActive: boolean;
  taskNumber: number;
  name: string;
  description: string | null;
  nextDueDate: string | null;
  status: string;
  visitId: string | null;
  isRecommended: boolean;
};

// A BuildOps task enriched with session completion data — returned by GET /vpm-sessions/:sessionId/tasks
export type EnrichedBuildOpsTask = {
  id: string;
  isActive: boolean;
  taskNumber: number;
  sortOrder: number;
  name: string;
  description: string | null;
  nextDueDate: string | null;
  status: string;
  visitId: string | null;
  isRecommended: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  completedById: number | null;
  completedBy: {
    id: number;
    displayName: string;
  } | null;
};

// POST /vpm-sessions — body to start a new session
export type CreateVpmSessionPayload = {
  buildingId: string;
  buildOpsJobId: string;
  snapshots?: {
    equipmentId: string;
    vpmSnapshotId: string;
  }[];
};

// POST /vpm-sessions/:sessionId/snapshots — body to select a snapshot for a piece of equipment
export type SelectSnapshotPayload = {
  equipmentId: string;
  vpmSnapshotId: string;
};

// POST /vpm-sessions/:sessionId/repairs — body to create a repair
export type CreateRepairPayload = {
  equipmentId: string;
  title: string;
  description: string;
  buildOpsDepartmentId: string;
  serviceAgreementId: string;
  jobTypeId: string;
};

// PUT /vpm-sessions/:sessionId/repairs/:repairId — body to update a repair, all fields optional
export type UpdateRepairPayload = {
  title?: string;
  description?: string;
  buildOpsDepartmentId?: string;
  serviceAgreementId?: string;
  jobTypeId?: string;
};

// POST /vpm-sessions/:sessionId/repairs/:repairId/tasks — body to create a repair task
export type CreateRepairTaskPayload = {
  title: string;
  description: string;
  sortOrder?: number;
  flagIds?: string[];
};

// PUT /vpm-sessions/:sessionId/repairs/:repairId/tasks/:taskId — body to update a repair task, all fields optional
export type UpdateRepairTaskPayload = {
  title?: string;
  description?: string;
  sortOrder?: number;
  flagIds?: string[];
};

// POST /vpm-snapshots/:snapshotId/flags — body to flag a variable on a snapshot
export type CreateVpmVariableFlagPayload = {
  vpmSnapshotId: string;
  variableName: string;
};

// PATCH /vpm-sessions/:sessionId — body to advance session status
export type UpdateVpmSessionPayload = {
  status?: VpmSessionStatus;
};

// POST /vpm-sessions/:sessionId/descriptions — body to generate or enhance a description via AI
export type GenerateDescriptionPayload = {
  mode: "generate" | "enhance";
  title: string;
  equipmentId: string;
  snapshotId: string;
  flagIds: string[];
  description?: string;
};

export type GenerateDescriptionResponse = {
  description: string;
};

export type SucceededRepair = {
  repairId: string;
  equipmentName: string;
  buildOpsJobId: string;
  buildOpsJobNumber: string;
};

export type FailedRepair = {
  repairId: string;
  equipmentName: string;
  error: string;
};

export type PublishSessionResult = {
  succeeded: SucceededRepair[];
  failed: FailedRepair[];
};

// Zustand store state — holds UI-only session state (job selection, snapshot selection) across the vPM flow
export type VpmSessionState = {
  activeBuildingId: string | null;
  selectedSnapshots: { equipmentId: string; vpmSnapshotId: string }[];
  activeBuildOpsJob: { buildingId: string; job: BuildOpsJob } | null;
  toggleSnapshotSelection: (snapshot: {
    equipmentId: string;
    vpmSnapshotId: string;
  }) => void;
  setActiveBuildOpsJob: (buildingId: string, job: BuildOpsJob | null) => void;
  setActiveBuildingId: (id: string) => void;
  clearSession: () => void;
};
