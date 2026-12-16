/**
 * `GET v3/aifaults` row — same shape as the API; types describe the contract we rely on.
 */

/** Discriminant on every row returned by `GET v3/aifaults`. */
export enum InsightType {
  AiInsight = "ai_insight",
  RuleInsight = "rule_insight",
}

export enum InsightSource {
  Model = "model",
  Rule = "rule",
}

export enum AiFaultCategory {
  Valid = "valid",
  Invalid = "invalid",
}

export enum InsightSeverity {
  General = "General",
  Moderate = "Moderate",
  Critical = "Critical",
}

/** `filters[severity]` values accepted by `GET v3/aifaults`. */
export enum InsightSeverityFilter {
  Critical = "critical",
  Moderate = "moderate",
  General = "general",
}

/** `filters[resolution]` values; the API defaults to `unresolved` when omitted. */
export enum InsightResolutionFilter {
  Resolved = "resolved",
  Unresolved = "unresolved",
  All = "all",
}

/** The filters that go into the request, and therefore into the query key. */
export interface AiFaultsListFilters {
  severity: InsightSeverityFilter;
  resolution: InsightResolutionFilter;
  insightType?: InsightType;
}

/** The endpoint rebuilds the caller's equipment scope per request and measured 8-23s. */
export const AI_FAULTS_TIMEOUT_MS = 60_000;

/** Cursor pagination on `GET v3/aifaults`; `nextCursor` is null once `hasMore` is false. */
export interface AiFaultsPagination {
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
}

export interface AiFaultsPage {
  data: ActiveInsightRow[];
  pagination: AiFaultsPagination;
}

export enum AiFaultConfidence {
  Low = "Low",
  Medium = "Medium",
  High = "High",
  VeryHigh = "Very High",
}

export interface AiFaultResolvedPatchBody {
  id: number;
  deviceId: string;
  qualityLabel: AiFaultCategory;
  feedback: string;
  mlInstruction: boolean;
  immediateService: boolean;
}

/** Request body for `POST v3/aifaults/notes`. */
export interface AiFaultNote {
  faultId: number;
  note: string;
  userName: string;
}

/** Request body for `POST share` — emails the insight to a recipient. */
export interface AiFaultShareBody {
  faultId: number;
  email: string;
  detectedAt: string;
}

/** Row from `GET v3/aifaults/notes/:faultId`. */
export interface AiFaultNoteRecord {
  id: number;
  fault_id: number;
  note: string;
  user_id: number;
  user_name: string;
  created_at: string;
}

/** Measure key → value snapshot from `GET v3/aifaults`, or null when absent. */
export type AiFaultKeyTelemetry = Record<string, string | number | boolean>;

export interface AiFaultBuildingContactInfo {
  name: string;
  email: string;
  phone: string;
}

export interface AiFaultBuildingCustomer {
  id: string;
  name: string;
  representative: string;
  phone: string;
  email: string;
  logo: string;
  corporateId: number;
  updatedAt: string;
  createdAt: string;
}

export interface AiFaultBuilding {
  id: string;
  name: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  primaryFunction: string | null;
  grossArea: number | null;
  yearBuilt: number | null;
  image: string | null;
  estElectricalRate: number;
  estAnnualCoolingUsage: number;
  estAnnualHeatingUsage: number;
  longitude: number;
  latitude: number;
  contactInfo: AiFaultBuildingContactInfo;
  customerId: string;
  isCbmEnrolled: boolean;
  updatedAt: string;
  createdAt: string;
  regionId: string;
  customer: AiFaultBuildingCustomer;
}

export interface AiFaultEquipmentDetails {
  id: string;
  name: string;
  documentId: string;
  building: AiFaultBuilding;
  compressorCount: number;
}

export interface AiFault {
  insight_type: InsightType.AiInsight;
  source: InsightSource;
  id: number;
  parent_id: number;
  telemetry_id: number;
  ts_time: string;
  is_correct: boolean;
  is_reviewed: boolean;
  is_resolved: boolean;
  sent_email: boolean;
  feedback: string | null;
  device_id: string;
  category: string;
  unit_tag: string;
  key_telemetry: AiFaultKeyTelemetry | null;
  quality_label: AiFaultCategory;
  fault_type: string;
  /** Lowercased, e.g. `"critical"` — normalise with `toInsightSeverity`. */
  display_severity: string;
  confidence: string;
  symptom: string;
  possible_causes: string[];
  recommended_checks: string[];
  technical_explanation: string;
  instructions: string | null;
  equipment_details: AiFaultEquipmentDetails;
}

/** Alert payload embedded in a `rule_insight` row from `GET v3/aifaults`. */
export interface RuleInsightAlert {
  id: string;
  name: string;
  severity: string;
  dispatcherAction: string;
  recommendations: string;
  createdAt: string;
  updatedAt: string;
  _id: string;
}

export interface RuleInsight {
  insight_type: InsightType.RuleInsight;
  source: InsightSource;
  result: string;
  table: number;
  _time: string;
  _start: string;
  _stop: string;
  _measurement: string;
  deviceId: string;
  equipmentId: string;
  ruleId: string;
  id: string;
  isRelapse: boolean;
  isTrendyInsight: boolean;
  status: string;
  telemetryId: string;
  telemetryTimestamp: number;
  alert: RuleInsightAlert;
  triggeredAt: number;
  elapsedTime: number;
  lastTriggeredAt: number;
  equipment_details: AiFaultEquipmentDetails;
}

/** Any row returned by `GET v3/aifaults`; discriminated on `insight_type`. */
export type ActiveInsightRow = AiFault | RuleInsight;

export type ActiveInsightStatusBadgesProps = {
  isResolved: boolean;
  isReviewed: boolean;
  resolutionCategory?: AiFaultCategory;
  source?: InsightSource;
  variant: "list" | "detail";
};

/** Tabs in the Key telemetries / Notes panel on an AI-based insight detail page. */
export enum KeyTelemetryTabId {
  Telemetry = "Key telemetries",
  Notes = "Notes",
}

/** Tabs in the Key telemetries / Notes panel on a rule-based insight detail page. */
export enum RuleKeyTelemetryTabId {
  Telemetry = "Key telemetries",
  Notes = "Notes",
}
