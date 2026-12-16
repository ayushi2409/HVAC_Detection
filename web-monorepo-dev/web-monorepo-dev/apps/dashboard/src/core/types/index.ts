import {
  AlertConfiguration,
  AlertMonitoring,
  SystemProfile as ApiSystemProfile,
  CustomerInfo,
  EquipmentInfo,
} from "@nclarityai/contracts";

import { TagCategory } from "@/app/(private)/equipment/_core/service.client";

export type ApiResponse<TData = unknown> = {
  status: string | boolean;
  data: TData;
  pagination?: {
    take: number;
    nextCursor: string;
  };
};

export type ApiErrorResponse = {
  statusCode: number;
  message: string | string[];
  error?: string;
  /** Stable machine-readable error code the client switches on. */
  code?: string;
  /** Optional structured payload (e.g. password-strength reasons/suggestions). */
  details?: {
    reasons?: string[];
    suggestions?: string[];
  };
};

export type PaginationQueryParams = {
  page: number;
  pageSize: number;
  paginate: 1 | 0;
};

export type GeoTag = {
  lat?: number;
  lng?: number;
};
export type EquipmentInfoSytemFrequency = "60Hz" | "50Hz";

export type EquipmentInfoCondenserPhase =
  | "Single Phase"
  | "Three Phase"
  | "1Phase"
  | "3Phase";

export type EquipmentInfoCondenserNominalVoltage =
  | "120V"
  | "208V/230V"
  | "460V"
  | "230V"
  | "240V"
  | "415V"
  | "575V";

export type EquipmentInfoCondenser = {
  Manufacturer?: string;
  ModelNumber?: string;
  NominalVoltage: EquipmentInfoCondenserNominalVoltage;
  Phase: EquipmentInfoCondenserPhase;
  SerialNumber?: string;
  location?: string;
};

export type EquipmentInfoAirHandler = {
  NominalVoltage?: string;
  Phase?: string;
  location?: string;
};

export type EquipmentInfoFurnace = {
  FurnaceType?: string;
  Manufacturer?: string;
  ModelNumber?: string;
  NominalVoltage?: string;
  Phase?: string;
  SerialNumber?: string;
  gasOrElectric?: string;
  imanifoldPressureHigh?: number;
  imanifoldPressureLow: number | null;
  location?: string;
  maxGasPressure: number | null;
  minGasPressure: number | null;
  ratedInput: number | null;
  ratedOutput: number | null;
  switchCutoutHigh?: number;
  switchCutoutLow: number | null;
  tempRise?: {
    value1: number | null;
    value2: number | null;
  };
};

export type Fo = {
  amp?: number;
  lp?: number;
  sc?: number;
  sh?: number;
  sp?: number;
};

export type Txv = {
  amp?: number;
  lp?: number;
  sc?: number;
  sh?: number;
  sp?: number;
};

export type PulseConfigDataValue = {
  alertConfiguration: AlertConfiguration[];
  alertsMonitoring: AlertMonitoring[];
  atmPres: number;
  customerInfo: CustomerInfo;
  equipmentInfo: EquipmentInfo;
  internetConnectionWIFI: boolean;
  systemProfile: ApiSystemProfile;
  oaSensorOptional?: boolean;
};

export enum EquipmentProfileListStatuses {
  MissingProfile = "Missing Equipment Profile",
  AwaitingInstallation = "Awaiting Installation",
  Online = "Stable",
}

export interface PulseConfigData {
  // #region Properties (14)

  _id: string;
  alertMonitoringUsers?: Array<string>;
  currentNoDataAlertCount: number;
  data: PulseConfigDataValue | null;
  inalert: number;
  inservice: boolean;
  lastMonthlySnapshotTS?: string;
  maxNoDataAlertCount: number;
  status: "inactive" | "true" | false;
  ts: number;
  ts_inservice?: number;
  ts_startStreaming?: number;
  ts_update: number;
  type: string;
  listStatus?: EquipmentProfileListStatuses;
  systemProfile?: ApiSystemProfile;
  oaSensorOptional?: boolean;

  // #endregion Properties (14)
}

export type ChartDataCoolingCallColor = "#E74C3C";
export type ChartDataHeatingCallColor = "#6BB5F2";
export type ChartDataNoCallColor = "#ededed";

type InsightPointKey =
  | "HighSideRestriction"
  | "BadValves"
  | "SevereOvercharge"
  | "HeatStripFailure"
  | "underCharge"
  | "LowSideRestriction"
  | "LowEvapAir"
  | "BadCompressorValves"
  | "TXVBulbBad"
  | "lowSplit"
  | "ReversingValve"
  | "overCharge"
  | "AirFlowProblem"
  | "DirtyCondenser"
  | "LowAmbientAirTemp"
  | "LooseTXVBulb"
  | "TXVBulbNotInsulated"
  | "HighEnvelopeHeatLoad"
  | "LowEnvelopeHeatLoad"
  | "SlightUnderCharge"
  | "HighSplit"
  | "Data unavailable";

export enum InsightSeverityColor {
  Critical = "#C02E1D",
  Moderate = "#F16C20",
  General = "#EBC844",
}

type InsightCommentKeyNumber = "1" | "2" | "3" | "4" | "5";
type InsightComment = {
  [key in InsightCommentKeyNumber]: string | number;
} & {
  alertsModified: {
    enable: unknown[];
    sup: unknown[];
  };
};
export interface Insight {
  // #region Properties (9)

  comments: InsightComment;
  custom: null | { pointName: string }[];
  email: string;
  emailSent: boolean;
  location: "Portal" | "app";
  points: InsightPointKey[];
  reviewed: boolean;
  ts_resolved: null | number;
  ts_triggered: number | null;

  // #endregion Properties (9)
}
/* eslint-enable camelcase */

export interface EquipmentTag {
  // #region Properties (8)

  __v: number;
  _id: string;
  accountId: number;
  category: TagCategory;
  createdAt: string;
  description: string;
  equipments: Array<string>;
  updatedAt: string;

  // #endregion Properties (8)
}

// eslint-disable-next-line no-shadow
export enum TagCategories {
  Accesories = "accesories",
  Location = "location",
  AreaServed = "areaServed",
}

export function isStringTypeGuard(value: unknown): value is string {
  return typeof value === "string";
}

export type EquipmentTagsByCategoryResponseData = {
  [key in TagCategory]: Array<EquipmentTag>;
};

export type PermissionMatches = {
  id: number;
  userId: number;
  permissions: number;
};

export type Permission = {
  id: number;
  name: string;
  isDefault: boolean;
  canDelete: boolean;
  groupId: number;
};

export type LoaderFunction = (params: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params: Record<string, any>;
}) => Promise<unknown>;

export enum EquipmentProfileMigrationVersionEnum {
  V1 = "2025-03-31",
  V2 = "2025-04-01",
}
