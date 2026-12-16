import { Equipment } from "@nclarityai/contracts";
import { useFormContext } from "react-hook-form";

import { useGetAllCorporationsQuery } from "../../../../../core/queries/useGetAllAccounts.queries";
import useGetAllEquipmentQuery from "../../../devices/_core/queries/useGetAllEquipment";

export function useEquipmentSelector() {
  const { watch } = useFormContext();
  const corporationsQuery = useGetAllCorporationsQuery();
  const equipmentQuery = useGetAllEquipmentQuery();
  const corporateWatcher = watch("corporateId");

  const equipmentOptions: Equipment[] = [];

  if (corporateWatcher && equipmentQuery.data?.equipment) {
    // Filter equipment by the selected corporate
    const filteredEquipment = equipmentQuery.data.equipment.filter(
      (equipment) =>
        equipment.building.customer.corporate.id === corporateWatcher,
    );

    equipmentOptions.push(...filteredEquipment);
  }

  return {
    equipmentOptions,
    corporationsQuery,
    equipmentQuery,
  };
}
