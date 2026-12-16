import { xEquipmentProfiles } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { EquipmentListWithSetting } from "@/app/(private)/equipment/_core/hooks/useEquipmentList";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { customerFilterStore } from "./customerFilter";

export function useGetDataDispatcherTable() {
  const { customer } = useSyncExternalStore(
    customerFilterStore.subscribe,
    customerFilterStore.getState,
  );

  const getAllEquipmentQuery = useGetAllEquipmentQuery();

  const equipment: (EquipmentListWithSetting & {
    buildingId?: string;
    customerId?: string;
  })[] =
    getAllEquipmentQuery.data?.data
      ?.map((equipment) => {
        const profileName = (
          equipment.equipmentProfile as unknown as xEquipmentProfiles.EquipmentProfile
        ).isDefault
          ? "Add Equipment Profile"
          : equipment.equipmentProfile?.systemProfile?.profileName ?? "";

        const equipmentName = (
          equipment.equipmentProfile as unknown as xEquipmentProfiles.EquipmentProfile
        ).isDefault
          ? equipment.pulseId
          : equipment.equipmentProfile?.data?.equipmentInfo?.System?.Name ?? "";

        return {
          equipmentId: equipment.id,
          id: equipment.pulseId,
          equipmentName,
          profileName,
          customerName: equipment.building.customer.name,
          buildingName: equipment.building.name ?? "",
          street: equipment.building.address ?? "",
          city: equipment.building.city ?? "",
          status: equipment.statusRecord,
          equipmentCondition: equipment.statusRecord.condition,
          pulseId: equipment.pulseId,
          installDate: DateTime.fromJSDate(
            equipment.equipmentProfile?.inServiceDate ?? new Date(),
          ).toMillis(),
          deviceType: equipment.device ? equipment.device.type.name : "",
          documentId: equipment.documentId,
          deviceId: equipment.device ? equipment.device.deviceId : "",
          buildingId: equipment.building.id,
          customerId: equipment.building.customer.id,
          device: equipment?.device,
        };
      })
      .sort((a, b) => a.equipmentName.localeCompare(b.equipmentName)) ?? [];

  if (!customer) {
    return {
      data: equipment,
      query: getAllEquipmentQuery,
    };
  }

  const filteredEquipment = equipment.filter(
    (item) => item.customerId === customer.id,
  );

  return {
    data: filteredEquipment,
    query: getAllEquipmentQuery,
  };
}
