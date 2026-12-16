export const VirtualPMQueryKeys = {
  peakLoadSnapshot: (
    equipmentId?: string,
    period?: string,
    vpmType?: string,
  ) => [
    "get-peak-load-snapshot",
    equipmentId ?? "",
    period ?? "DAILY",
    vpmType ?? "VPM1",
  ],
  allMeasures: ["allMeasures"] as const,
  removeSnapshot: (buildingId: string, snapshotId: string) =>
    ["remove-snapshot-item", buildingId, snapshotId] as const,
  addSnapshot: (buildingId: string, snapshotId: string) => [
    "add-snapshot-item",
    buildingId,
    snapshotId,
  ],
  vpmFlags: (snapshotId?: string) => ["vpm-flags", snapshotId ?? ""] as const,
  snapshotExportList: (buildingId: string, exportId: string) => [
    "snapshot-export-list",
    buildingId,
    exportId,
  ],
  removeAll: (buildingId: string, exportId: string) => [
    "removeAllSnapshots",
    buildingId,
    exportId,
  ],
  snapshotsByRange: (
    from: Date,
    to: Date,
    equipmentId?: string,
    vpmType?: string,
  ) => [
    "snapshots-by-range",
    equipmentId ?? "",
    vpmType ?? "COOLING",
    from.toString(),
    to.toString(),
  ],

  // --- vPM Session query keys ---
  activeSession: (buildingId: string) =>
    ["vpm-active-session", buildingId] as const,
  session: (sessionId: string) => ["vpm-session", sessionId] as const,
  buildOpsJobs: (buildingId: string) =>
    ["vpm-buildops-jobs", buildingId] as const,
  sessionSnapshots: (sessionId: string) =>
    ["vpm-session-snapshots", sessionId] as const,
  tasks: (sessionId: string, equipmentId?: string) =>
    ["vpm-tasks", sessionId, equipmentId ?? ""] as const,
  repairs: (sessionId: string, equipmentId?: string) =>
    ["vpm-repairs", sessionId, equipmentId ?? ""] as const,
  repair: (sessionId: string, repairId: string) =>
    ["vpm-repair", sessionId, repairId] as const,
  equipmentReport: (sessionId: string, equipmentId: string) =>
    ["vpm-equipment-report", sessionId, equipmentId] as const,
  buildopsDepartments: (sessionId: string) =>
    ["vpm-buildops-departments", sessionId] as const,
  serviceAgreements: (customerId?: string) =>
    ["vpm-buildops-service-agreements", customerId ?? ""] as const,
  jobTypes: (category?: string) =>
    ["vpm-buildops-job-types", category ?? ""] as const,
};
