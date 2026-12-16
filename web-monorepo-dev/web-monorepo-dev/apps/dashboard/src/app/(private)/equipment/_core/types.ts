import {
  Building,
  Device,
  Equipment,
  EquipmentStatusRecord,
  xEquipmentProfiles,
} from "@nclarityai/contracts";

import type { CTRange } from "./service.client";

export type EquipmentSortField = "name" | "createdAt";

export type EquipmentExpandKey =
  | "building"
  | "device"
  | "profile"
  | "systemProfile"
  | "refrigerant"
  | "schedule"
  | "statusRecord"
  | "insightRules";

export type EquipmentFilterField =
  | "name"
  | "buildingId"
  | "equipmentTypeId"
  | "status"
  | "pulseId";

export type EquipmentFilters = Partial<
  Record<EquipmentFilterField, string | string[]>
>;

export type GetEquipmentServerSideParams = {
  limit: number;
  cursor?: string;
  search?: string;
  sort?: EquipmentSortField;
  order?: "asc" | "desc";
  filters?: EquipmentFilters;
  expand?: EquipmentExpandKey[];
};

export type EquipmentServerSideRow = Equipment & {
  building?: Pick<Building, "id" | "name">;
  device?: Pick<Device, "id" | "deviceId" | "status" | "state">;
  profile?: xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  };
  systemProfile?: { id: string; profileName: string | null };
  statusRecord?: EquipmentStatusRecord;
  modelActive?: boolean;
  modelStatus?: string;
  modelStatusReason?: string;
};

export type GetEquipmentServerSideResponse = {
  status: string;
  data: EquipmentServerSideRow[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
    limit: number;
  };
};
