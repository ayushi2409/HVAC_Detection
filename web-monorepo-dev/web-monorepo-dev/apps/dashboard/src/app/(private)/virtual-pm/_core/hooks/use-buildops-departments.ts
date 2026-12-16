import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";

export function useBuildOpsDepartments(sessionId: string) {
  const query = useQuery({
    queryKey: VirtualPMQueryKeys.buildopsDepartments(sessionId),
    queryFn: () => VirtualPMService.getBuildOpsDepartments(sessionId),
    enabled: Boolean(sessionId),
  });

  return { ...query, data: Array.isArray(query.data) ? query.data : [] };
}
