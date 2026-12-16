import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";

export function useBuildOpsServiceAgreements(customerId?: string) {
  const query = useQuery({
    queryKey: VirtualPMQueryKeys.serviceAgreements(customerId),
    queryFn: () => VirtualPMService.getServiceAgreements(customerId),
    enabled: Boolean(customerId),
  });

  return {
    ...query,
    data: Array.isArray(query.data) ? query.data : [],
    isLoadingAgreements: query.isFetching,
  };
}
