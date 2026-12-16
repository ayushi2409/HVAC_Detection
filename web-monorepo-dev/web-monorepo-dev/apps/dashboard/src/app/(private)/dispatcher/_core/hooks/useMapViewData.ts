import { UseQueryOptions, useQueries } from "@tanstack/react-query";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { GetAllBuildingsResponseData } from "@/app/(private)/buildings/_core/client";
import {
  buildingsQueryDefinition,
  getBuildingsConditionQueryDefinition,
} from "@/core/queries/buildings.queries";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { customerFilterStore } from "./customerFilter";

export function useMapViewData() {
  const { customer } = useSyncExternalStore(
    customerFilterStore.subscribe,
    customerFilterStore.getState,
  );

  const [buildingsConditionQuery, buildingsQuery] = useQueries<
    [
      ReturnType<typeof getBuildingsConditionQueryDefinition>,
      ReturnType<typeof buildingsQueryDefinition>,
    ]
  >({
    queries: [
      getBuildingsConditionQueryDefinition(),
      buildingsQueryDefinition({
        select: (data) => {
          if (!customer) {
            return data;
          }

          return data.filter((item) => item.customerId === customer?.id);
        },
      }) as UseQueryOptions<
        GetAllBuildingsResponseData,
        unknown,
        GetAllBuildingsResponseData
      >,
    ],
  });

  const equipmentQuery = useGetAllEquipmentQuery();

  return {
    equipmentQuery,
    buildingsQuery,
    buildingsConditionQuery,
  };
}
