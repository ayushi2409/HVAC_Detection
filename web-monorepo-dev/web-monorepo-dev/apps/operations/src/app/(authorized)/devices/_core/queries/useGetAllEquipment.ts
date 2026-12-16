import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import EquipmentService, {
  GetAllEquipmentResponseData,
} from "@/app/(authorized)/devices/_core/services/client";

export type EquipmentFilterParams = {
  excludes?: ("device" | "profile")[];
};

export const equipmentQueryKeys = {
  listAll: (filters?: EquipmentFilterParams) => [
    "equipment",
    "list",
    ["exclude", filters?.excludes?.join(",") ?? "none"],
  ],
};

export default function useGetAllEquipmentQuery(
  filters?: EquipmentFilterParams,
  options?: UseQueryOptions<GetAllEquipmentResponseData>,
) {
  const pulsesQuery = useQuery({
    queryKey: equipmentQueryKeys.listAll(filters),
    queryFn: () => EquipmentService.getAllEquipment(filters),
    ...options,
  });

  return pulsesQuery;
}
