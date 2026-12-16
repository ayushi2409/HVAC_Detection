import { AlertTriggerStatus, DeviceState } from "@nclarityai/contracts";

import type { AiFaultsListFilters } from "@/app/(private)/active-insights/_core/aiFaults.api";
import { EquipmentPerformanceAggregationType } from "@/app/(private)/buildings/_core/client";

type QueryKeysByService =
  | "chart-data"
  | "pulses"
  | "insights"
  | "equipment"
  | "equipmentTags"
  | "accounts"
  | "systemProfiles"
  | "customInsights"
  | "customers"
  | "buildings"
  | "regions"
  | "alerts"
  | "unassignedPulses"
  | "users"
  | "preferences"
  | "supportAccess"
  | "refrigerants"
  | "performanceIndicators"
  | "notifications"
  | "device"
  | "tags"
  | "aiFaults"
  | "jobs"
  | "tasks";

type DetailQueryKeyByService<Service extends QueryKeysByService> = (
  id: string | number,
) => [Service, typeof id, "detail"];

type QueryKeysFactory<Service extends QueryKeysByService> = {
  detail: DetailQueryKeyByService<Service>;
  list: [Service, "list"];
};

type PaginationQueryKeyByService<Service extends QueryKeysByService> = (
  offset: number,
  limit: number,
) => [Service, "pagination", typeof offset, typeof limit];

type InsightsByPulsesQueryKey<Service extends QueryKeysByService> = (
  pulseIds: string[],
) => [Service, "byPulses", typeof pulseIds];

type PulsesQueryKeysFactory = QueryKeysFactory<"pulses"> & {
  config: (pulseId: string) => ["pulses", "config", typeof pulseId];
  tags: (pulseId: string) => ["pulses", "tags", typeof pulseId];
};
type InsightsQueryKeysFactory = QueryKeysFactory<"insights"> & {
  byPulses: InsightsByPulsesQueryKey<"insights">;
  history: PaginationQueryKeyByService<"insights">;
};
type AccountsQueryKeysFactory = QueryKeysFactory<"accounts"> & {
  tags: (
    accountId?: string,
  ) => ["accounts", "tags", typeof accountId] | ["accounts", "tags"];
};
type AlertsQueryKeysFactory = {
  list: (status: AlertTriggerStatus) => ["alerts", "list", typeof status];
  detail: (id: string) => ["alerts", typeof id, "detail"];
  pulses: (pulseIds: string[]) => ["alerts", "list", "pulses", typeof pulseIds];
  severitySummary: ["alerts", "severitySummary"];
  history: (
    offset: number,
    limit: number,
    pulseId?: string,
  ) => ["alerts", "pagination", typeof offset, typeof limit, typeof pulseId];
  historyByAlertId: (
    alertId: string,
    skip: number,
    limit: number,
  ) => [
    "alerts",
    "history",
    "byAlertId",
    typeof alertId,
    typeof skip,
    typeof limit,
  ];
};
type EquipmentQueryKeysFactory = QueryKeysFactory<"equipment"> & {
  pulseId: (
    pulseId: string,
  ) => ["equipment", "detail", typeof pulseId, "pulseId"];
  photos: (equipmentId: string) => ["equipment", "photos", typeof equipmentId];
  paginate: (
    take: number,
    nextCursor?: string,
  ) => ["equipment", "list", "paginate", typeof take, typeof nextCursor];
  deviceLookups: ["equipment", "deviceLookups"];
};

type PulsesKeys = PulsesQueryKeysFactory;
type EquipmentKeys = EquipmentQueryKeysFactory;
type EquipmentTagsKeys = QueryKeysFactory<"equipmentTags">;
type SystemProfilesKeys = QueryKeysFactory<"systemProfiles">;
type CustomInsightsKeys = QueryKeysFactory<"customInsights"> & {
  paginate: (
    take: number,
    nextCursor?: string,
  ) => ["customInsights", "list", "paginate", typeof take, typeof nextCursor];
};
type CustomersKeys = QueryKeysFactory<"customers"> & {
  paginate: (
    take: number,
    nextCursor?: string,
  ) => ["customers", "list", "paginate", typeof take, typeof nextCursor];
};
type BuildingsKeys = Omit<QueryKeysFactory<"buildings">, "list"> & {
  condition: ["buildings", "list", "condition"];
  equipment: (id: string | number) => ["buildings", typeof id, "equipment"];
  paginate: (
    take: number,
    nextCursor?: string,
  ) => ["buildings", "list", "paginate", typeof take, typeof nextCursor];
};
type RegionsKeys = QueryKeysFactory<"regions">;
type UnassignedPulsesKeys = QueryKeysFactory<"unassignedPulses">;
type UserKeys = QueryKeysFactory<"users"> & {
  paginate: (
    take: number,
    nextCursor?: string,
  ) => ["users", "list", "paginate", typeof take, typeof nextCursor];
};
type PreferencesKeys = QueryKeysFactory<"preferences"> & {
  alwaysOn: ["preferences", "alwaysOn"];
};

type RefrigerantsKeys = QueryKeysFactory<"refrigerants">;
type PerformanceIndicatorsKeys = QueryKeysFactory<"performanceIndicators"> & {
  byEquipment: (
    equipmentId: string,
    aggregationType: EquipmentPerformanceAggregationType,
  ) => [
    "performanceIndicators",
    typeof aggregationType,
    "byEquipment",
    typeof equipmentId,
  ];
  byBuilding: (
    buildingId: string,
    aggregationType: EquipmentPerformanceAggregationType,
  ) => [
    "performanceIndicators",
    typeof aggregationType,
    "byBuilding",
    typeof buildingId,
  ];
};

type NotificationsKeys = QueryKeysFactory<"notifications">;

type DeviceQueryKeysFactory = {
  list: (state?: DeviceState) => ["devices", "list", typeof state];
  detail: (deviceId: string) => ["devices", typeof deviceId, "detail"];
  status: (deviceId: string) => ["devices", typeof deviceId, "status"];
};

type TagsKeys = QueryKeysFactory<"tags"> & {
  equipment: (equipmentId: string) => ["tags", "equipment", typeof equipmentId];
};

type AiFaultsKeys = QueryKeysFactory<"aiFaults"> & {
  notes: (faultId: number) => ["aiFaults", typeof faultId, "notes"];
  listByFilters: (
    filters: AiFaultsListFilters,
  ) => ["aiFaults", "list", typeof filters];
};

export const pulsesKeys: PulsesKeys = {
  config: (pulseId: string) => ["pulses", "config", pulseId],
  detail: (id: number | string) => ["pulses", id, "detail"],
  list: ["pulses", "list"],
  tags: (pulseId) => ["pulses", "tags", pulseId],
};

export const insightsKeys: InsightsQueryKeysFactory = {
  byPulses: (pulseIds: string[]) => ["insights", "byPulses", pulseIds],
  detail: (id: number | string) => ["insights", id, "detail"],
  history: (offset: number, limit: number) => [
    "insights",
    "pagination",
    offset,
    limit,
  ],
  list: ["insights", "list"],
};

export const equipmentKeys: EquipmentKeys = {
  detail: (id: string | number) => ["equipment", id, "detail"],
  list: ["equipment", "list"],
  pulseId: (pulseId: string) => ["equipment", "detail", pulseId, "pulseId"],
  photos: (equipmentId: string) => ["equipment", "photos", equipmentId],
  paginate: (take: number, nextCursor?: string) => [
    "equipment",
    "list",
    "paginate",
    take,
    nextCursor,
  ],
  deviceLookups: ["equipment", "deviceLookups"],
};

export const equipmentTagsKeys: EquipmentTagsKeys = {
  detail: (id: string | number) => ["equipmentTags", id, "detail"],
  list: ["equipmentTags", "list"],
};

export const accountsKeys: AccountsQueryKeysFactory = {
  detail: (id: string | number) => ["accounts", id, "detail"],
  list: ["accounts", "list"],
  tags: (accountId?: string) =>
    accountId ? ["accounts", "tags", accountId] : ["accounts", "tags"],
};

export const systemProfilesKeys: SystemProfilesKeys = {
  detail: (profileId: string | number) => [
    "systemProfiles",
    profileId,
    "detail",
  ],
  list: ["systemProfiles", "list"],
};

export const customInsightsKeys: CustomInsightsKeys = {
  detail: (id: string | number) => ["customInsights", id, "detail"],
  list: ["customInsights", "list"],
  paginate: (take: number, nextCursor?: string) => [
    "customInsights",
    "list",
    "paginate",
    take,
    nextCursor,
  ],
};

export const customersKeys: CustomersKeys = {
  detail: (id: string | number) => ["customers", id, "detail"],
  list: ["customers", "list"],
  paginate: (take: number, nextCursor?: string) => [
    "customers",
    "list",
    "paginate",
    take,
    nextCursor,
  ],
};

export const buildingsKeys: BuildingsKeys = {
  detail: (id: string | number) => ["buildings", id, "detail"],
  condition: ["buildings", "list", "condition"],
  equipment: (id: string | number) => ["buildings", id, "equipment"],
  paginate: (take: number, nextCursor?: string) => [
    "buildings",
    "list",
    "paginate",
    take,
    nextCursor,
  ],
};
export const regionsKeys: RegionsKeys = {
  detail: (id: string | number) => ["regions", id, "detail"],
  list: ["regions", "list"],
};
export const alertsKeys: AlertsQueryKeysFactory = {
  list: (status) => ["alerts", "list", status],
  detail: (id: string) => ["alerts", id, "detail"],
  pulses: (pulseIds: string[]) => ["alerts", "list", "pulses", pulseIds],
  severitySummary: ["alerts", "severitySummary"],
  history: (offset: number, limit: number, pulseId?: string) => [
    "alerts",
    "pagination",
    offset,
    limit,
    pulseId,
  ],
  historyByAlertId: (alertId: string, skip: number, limit: number) => [
    "alerts",
    "history",
    "byAlertId",
    alertId,
    skip,
    limit,
  ],
};
export const unassignedPulsesKeys: UnassignedPulsesKeys = {
  detail: (id: string | number) => ["unassignedPulses", id, "detail"],
  list: ["unassignedPulses", "list"],
};

export const usersKeys: UserKeys = {
  detail: (id: string | number) => ["users", id, "detail"],
  list: ["users", "list"],
  paginate: (take: number, nextCursor?: string) => [
    "users",
    "list",
    "paginate",
    take,
    nextCursor,
  ],
};
export const preferencesKeys: PreferencesKeys = {
  detail: (id: string | number) => ["preferences", id, "detail"],
  list: ["preferences", "list"],
  alwaysOn: ["preferences", "alwaysOn"],
};

export const supportAccessKeys: QueryKeysFactory<"supportAccess"> = {
  detail: (id: string | number) => ["supportAccess", id, "detail"],
  list: ["supportAccess", "list"],
};

export const refrigerantKeys: RefrigerantsKeys = {
  detail: (id: string | number) => ["refrigerants", id, "detail"],
  list: ["refrigerants", "list"],
};

export const performanceIndicatorsKeys: PerformanceIndicatorsKeys = {
  detail: (id: string | number) => ["performanceIndicators", id, "detail"],
  list: ["performanceIndicators", "list"],
  byEquipment: (equipmentId, aggregationType) => [
    "performanceIndicators",
    aggregationType,
    "byEquipment",
    equipmentId,
  ],
  byBuilding: (buildingId, aggregationType) => [
    "performanceIndicators",
    aggregationType,
    "byBuilding",
    buildingId,
  ],
};

export const notificationsKeys: NotificationsKeys = {
  detail: (id: string | number) => ["notifications", id, "detail"],
  list: ["notifications", "list"],
};

export const deviceKeys: DeviceQueryKeysFactory = {
  list: (state) => ["devices", "list", state],
  detail: (id) => ["devices", id, "detail"],
  status: (deviceId) => ["devices", deviceId, "status"],
};

export const tagsKeys: TagsKeys = {
  list: ["tags", "list"],
  detail: (id: string | number) => ["tags", id, "detail"],
  equipment: (equipmentId: string) => ["tags", "equipment", equipmentId],
};

export const aiFaultsKeys: AiFaultsKeys = {
  detail: (id: string | number) => ["aiFaults", id, "detail"],
  list: ["aiFaults", "list"],
  notes: (faultId) => ["aiFaults", faultId, "notes"],
  listByFilters: (filters) => ["aiFaults", "list", filters],
};

type JobsKeys = QueryKeysFactory<"jobs"> & {
  listForEquipment: (
    equipmentId: string,
    status: string,
  ) => [
    "jobs",
    "list",
    "equipment",
    typeof equipmentId,
    "status",
    typeof status,
  ];
};

export const jobsKeys: JobsKeys = {
  detail: (id: string | number) => ["jobs", id, "detail"],
  list: ["jobs", "list"],
  listForEquipment: (equipmentId: string, status: string) => [
    "jobs",
    "list",
    "equipment",
    equipmentId,
    "status",
    status,
  ],
};

type TasksKeysFactory = QueryKeysFactory<"tasks"> & {
  // Deliberately NOT nested under `list` (["tasks", "list", ...]) — React
  // Query's setQueryDefaults(tasksKeys.list, { initialData }) in
  // tasks-table.tsx prefix-matches any key that extends `list`, which
  // would leak the unfiltered task list in as this query's initial data.
  byJob: (jobId: string) => ["tasks", "byJob", typeof jobId];
  byEquipment: (
    equipmentId: string,
  ) => ["tasks", "byEquipment", typeof equipmentId];
};

export const tasksKeys: TasksKeysFactory = {
  detail: (id: string | number) => ["tasks", id, "detail"],
  list: ["tasks", "list"],
  byJob: (jobId: string) => ["tasks", "byJob", jobId],
  byEquipment: (equipmentId: string) => ["tasks", "byEquipment", equipmentId],
};
