import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import type { JobTypeCategory } from "../types/vpm-session";

export function useBuildOpsJobTypes(category?: JobTypeCategory) {
  const query = useQuery({
    queryKey: VirtualPMQueryKeys.jobTypes(category),
    queryFn: () => VirtualPMService.getCatalogJobTypes(category),
  });

  return { ...query, data: Array.isArray(query.data) ? query.data : [] };
}
