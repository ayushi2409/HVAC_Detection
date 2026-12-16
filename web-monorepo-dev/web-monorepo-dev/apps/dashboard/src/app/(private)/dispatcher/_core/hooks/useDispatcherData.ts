import { useGetAllBuildingsQuery } from "@/core/queries/buildings.queries";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";

export function useDispatcherData() {
  const equipmentQuery = useGetAllEquipmentQuery();
  const buildingsQuery = useGetAllBuildingsQuery();

  return {
    equipmentQuery,
    buildingsQuery,
  };
}
