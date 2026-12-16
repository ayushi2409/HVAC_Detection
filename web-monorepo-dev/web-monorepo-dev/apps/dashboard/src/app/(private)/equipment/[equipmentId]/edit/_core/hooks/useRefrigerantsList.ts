import { useQuery } from "@tanstack/react-query";

import { refrigerantKeys } from "@/core/factories/queryKeys.factory";
import { RefrigerantsService } from "@/core/services/refrigerants.service";

export function useFetchRefrigerantsList() {
  return useQuery({
    queryKey: refrigerantKeys.list,
    queryFn: RefrigerantsService.getRefrigerantList,
    cacheTime: 1000 * 60 * 60 * 24,
  });
}
