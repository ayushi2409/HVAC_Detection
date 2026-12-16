import { xEquipmentProfiles } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { refrigerantKeys } from "../factories/queryKeys.factory";
import { RefrigerantsService } from "../services/refrigerants.service";
import { ApiErrorResponse } from "../types";

export function getRefrigerantQueryDefinition(id: number) {
  const queryKey = refrigerantKeys.detail(id);

  return {
    queryKey,
    queryFn: () => {
      return RefrigerantsService.getRefrigerantById(id);
    },
  };
}

export function useGetRefrigerantQuery(
  id: number,
  options?: UseQueryOptions<
    xEquipmentProfiles.Refrigerant,
    ApiErrorResponse,
    xEquipmentProfiles.Refrigerant
  >,
) {
  const queryDefinition = getRefrigerantQueryDefinition(id);

  const query = useQuery<
    xEquipmentProfiles.Refrigerant,
    ApiErrorResponse,
    xEquipmentProfiles.Refrigerant
  >({
    ...options,
    ...queryDefinition,
  });

  return query;
}
