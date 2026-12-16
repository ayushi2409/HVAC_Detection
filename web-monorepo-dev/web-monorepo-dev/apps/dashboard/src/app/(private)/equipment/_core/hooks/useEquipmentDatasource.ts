import { createCursorDatasource } from "@nclarity/shared";
import { IServerSideDatasource } from "ag-grid-community";
import { DateTime } from "luxon";
import { useMemo } from "react";

import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import type { EquipmentServerSideRow } from "@/app/(private)/equipment/_core/types";
import type { EquipmentListWithSetting } from "./useEquipmentList";
import { useDeviceTypeLookup, useGatewayIdLookup } from "./useEquipmentLookups";

export const FILTER_ALLOWLIST = ["equipmentName"] as const;

const EXPAND = [
  "building",
  "device",
  "profile",
  "systemProfile",
  "statusRecord",
] as const;

function mapEquipmentRow(
  equipment: EquipmentServerSideRow,
  deviceTypeLookup: Map<string, string>,
  gatewayIdLookup: Map<string, string>,
): EquipmentListWithSetting {
  const isDefaultProfile = equipment.profile?.isDefault ?? false;
  const profileName = isDefaultProfile
    ? "Add Equipment Profile"
    : equipment.systemProfile?.profileName ?? "";
  const equipmentName =
    isDefaultProfile && !equipment.deviceId
      ? "Add Equipment Profile"
      : equipment.profile?.data?.equipmentInfo?.System?.Name ?? "";

  return {
    equipmentId: equipment.id,
    equipmentName,
    profileName,
    buildingName: equipment.building?.name ?? "",
    equipmentCondition: equipment.statusRecord?.condition,
    pulseId: equipment.pulseId,
    installDate: equipment.profile?.inServiceDate
      ? DateTime.fromISO(equipment.profile.inServiceDate.toString()).toMillis()
      : undefined,
    deviceType: equipment.device
      ? deviceTypeLookup.get(equipment.device.id) ?? ""
      : "",
    gatewayId: equipment.device
      ? gatewayIdLookup.get(equipment.device.id)
      : undefined,
    documentId: equipment.documentId,
    deviceId: equipment.device ? equipment.device.deviceId : "",
    modelStatus: equipment.modelStatus,
    modelStatusReason: equipment.modelStatusReason,
  };
}

export function useEquipmentDatasource(
  buildingId?: string,
): IServerSideDatasource {
  const { data: deviceTypeLookup = new Map<string, string>() } =
    useDeviceTypeLookup();
  const { data: gatewayIdLookup = new Map<string, string>() } =
    useGatewayIdLookup();

  return useMemo<IServerSideDatasource>(
    () =>
      createCursorDatasource<EquipmentListWithSetting, EquipmentServerSideRow>({
        allowlist: { filter: FILTER_ALLOWLIST },
        fetchPage: async ({ limit, cursor, sort, filter }) => {
          const nameFilter = filter.equipmentName as
            | { filter?: string }
            | undefined;
          const nameSort = sort.find((s) => s.field === "equipmentName");

          const response = await EquipmentService.getAllEquipmentServerSide({
            limit,
            cursor,
            sort: nameSort ? "name" : undefined,
            order: nameSort?.direction,
            filters: {
              ...(nameFilter?.filter && { name: nameFilter.filter }),
              ...(buildingId && { buildingId }),
            },
            expand: [...EXPAND],
          });

          return {
            data: response.data,
            pagination: {
              nextCursor: response.pagination.nextCursor,
              hasMore: response.pagination.hasMore,
            },
          };
        },
        mapRow: (row) =>
          mapEquipmentRow(row, deviceTypeLookup, gatewayIdLookup),
      }),
    [buildingId, deviceTypeLookup, gatewayIdLookup],
  );
}
